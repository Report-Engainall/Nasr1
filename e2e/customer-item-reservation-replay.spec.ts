import { test, expect, type Page } from "@playwright/test";
import postgres from "postgres";

// This test writes an append-only reservation and immutable FEFO allocation into the
// shared disposable DB. A Playwright whole-test retry would reuse that committed fixture
// and create a second reservation. The scenario below already tests the real same-key
// application retry after a deliberately lost acknowledgement, so framework retries are
// disabled for this DB-mutating test unless the fixture is recreated per attempt.
test.describe.configure({ retries: 0 });

const ORGANIZATION_A = "a0000000-0000-0000-0000-000000000001";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "تسجيل الدخول" })).toBeVisible();
  await page.getByLabel("البريد الإلكتروني").fill(email);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page).toHaveURL((url) => new URL(url).pathname === "/", { timeout: 20_000 });
  const authenticated = await page.evaluate(() =>
    Object.entries(window.localStorage).some(([key, value]) => {
      if (!key.endsWith("-auth-token")) return false;
      try {
        const session = JSON.parse(value) as { access_token?: unknown };
        return typeof session.access_token === "string" && session.access_token.length > 20;
      } catch {
        return false;
      }
    }),
  );
  expect(authenticated).toBe(true);
}

async function accessToken(page: Page): Promise<string> {
  const token = await page.evaluate(() => {
    const entry = Object.entries(window.localStorage).find(([key]) => key.endsWith("-auth-token"));
    if (!entry) return null;
    try {
      const session = JSON.parse(entry[1]) as { access_token?: unknown };
      return typeof session.access_token === "string" ? session.access_token : null;
    } catch {
      return null;
    }
  });
  expect(token, "The authenticated local customer must expose a persisted access token.").toBeTruthy();
  return token!;
}

async function invokeCreateReservationRpc(
  page: Page,
  supabaseUrl: string,
  publishableKey: string,
  payload: Record<string, unknown>,
): Promise<{ status: number; body: Record<string, unknown> | null }> {
  const token = await accessToken(page);
  return page.evaluate(async ({ url, key, access, requestBody }) => {
    const response = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/create_customer_item_reservation", {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + access,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });
    const raw = await response.text();
    let parsed: unknown = null;
    try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; }
    return {
      status: response.status,
      body: parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed as Record<string, unknown>
        : null,
    };
  }, { url: supabaseUrl, key: publishableKey, access: token, requestBody: payload });
}

function localOnlyFixture() {
  const values = {
    baseUrl: process.env.E2E_BASE_URL ?? "",
    sourceSha: process.env.E2E_SOURCE_SHA ?? "",
    customerEmail: process.env.E2E_EMAIL ?? "",
    customerPassword: process.env.E2E_PASSWORD ?? "",
    foreignEmail: process.env.E2E_EMAIL_B ?? "",
    foreignPassword: process.env.E2E_PASSWORD_B ?? "",
    productId: process.env.E2E_RESERVATION_PRODUCT_ID ?? "",
    branchId: process.env.E2E_RESERVATION_BRANCH_ID ?? "",
    branchName: process.env.E2E_RESERVATION_BRANCH_NAME ?? "",
    warehouseId: process.env.E2E_RESERVATION_WAREHOUSE_ID ?? "",
    databaseUrl: process.env.TEST_DATABASE_URL ?? "",
    supabaseUrl: process.env.SUPABASE_URL ?? "",
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? "",
  };
  if (Object.values(values).some((value) => !value)) {
    throw new Error("Isolated P2 local customers, product, assigned reservation branch, warehouse and PostgreSQL fixture are required.");
  }
  const preview = new URL(values.baseUrl);
  const database = new URL(values.databaseUrl);
  const supabase = new URL(values.supabaseUrl);
  if (![ "localhost", "127.0.0.1" ].includes(preview.hostname) || preview.port !== "4173" ||
      !/^[0-9a-f]{40}$/.test(values.sourceSha) ||
      !["localhost", "127.0.0.1"].includes(database.hostname) ||
      !database.port || database.port === "5432" || database.port === "6543" ||
      !["localhost", "127.0.0.1"].includes(supabase.hostname) ||
      supabase.protocol !== "http:" || supabase.port !== "54321" ||
      !UUID.test(values.productId) || !UUID.test(values.branchId) || !UUID.test(values.warehouseId)) {
    throw new Error("Customer reservation browser proof is restricted to exact-SHA loopback Supabase and disposable PostgreSQL 17 only.");
  }
  return values;
}

test("customer creates, safely retries and cancels one branch reservation; foreign tenant is denied", async ({ browser }, testInfo) => {
  test.setTimeout(5 * 60 * 1000);
  const fixture = localOnlyFixture();
  const sql = postgres(fixture.databaseUrl, { max: 1, prepare: false, idle_timeout: 5 });
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  let createCalls = 0;
  const capturedRequests: {
    first: Record<string, unknown> | null;
    replay: Record<string, unknown> | null;
  } = { first: null, replay: null };
  let committedReservationId = "";

  try {
    const customerRows = await sql.unsafe(
      "select id::text,profile_id::text from public.customers " +
      "where organization_id=$1::uuid and email=$2::text and status='approved'",
      [ORGANIZATION_A, fixture.customerEmail],
    );
    expect(customerRows).toHaveLength(1);
    const customerId = String(customerRows[0].id);
    const profileId = String(customerRows[0].profile_id);

    const reservationStockPreflight = await sql.unsafe(
      "select bal.quantity_on_hand::text as balance_on_hand,bal.quantity_reserved::text as balance_reserved," +
      "count(batch.id)::integer as batch_count,coalesce(sum(batch.quantity_on_hand),0)::text as batch_on_hand," +
      "coalesce(sum(batch.quantity_reserved),0)::text as batch_reserved,coalesce(sum(batch.quantity_available),0)::text as batch_available " +
      "from public.inventory_balances bal " +
      "left join public.inventory_batches batch on batch.organization_id=$1::uuid and batch.product_id=bal.product_id and batch.warehouse_id=bal.warehouse_id " +
      "where bal.product_id=$2::uuid and bal.warehouse_id=$3::uuid " +
      "group by bal.id",
      [ORGANIZATION_A, fixture.productId, fixture.warehouseId],
    );
    const reservationHistoryPreflight = await sql.unsafe(
      "select count(*)::integer as reservation_count,count(*) filter (where status='active')::integer as active_reservation_count " +
      "from public.customer_item_reservations where organization_id=$1::uuid and customer_id=$2::uuid and branch_id=$3::uuid and product_id=$4::uuid",
      [ORGANIZATION_A, customerId, fixture.branchId, fixture.productId],
    );
    const reservationAllocationPreflight = await sql.unsafe(
      "select count(*)::integer as allocation_count from public.customer_item_reservation_batches " +
      "where organization_id=$1::uuid and product_id=$2::uuid and warehouse_id=$3::uuid",
      [ORGANIZATION_A, fixture.productId, fixture.warehouseId],
    );
    await testInfo.attach("customer-reservation-clean-stock-preflight.json", {
      body: JSON.stringify({
        stock: reservationStockPreflight,
        reservations: reservationHistoryPreflight,
        allocations: reservationAllocationPreflight,
      }, null, 2),
      contentType: "application/json",
    });
    expect(reservationStockPreflight).toHaveLength(1);
    expect(Number(reservationStockPreflight[0].balance_on_hand)).toBe(20);
    expect(Number(reservationStockPreflight[0].balance_reserved)).toBe(0);
    expect(Number(reservationStockPreflight[0].batch_count)).toBeGreaterThan(0);
    expect(Number(reservationStockPreflight[0].batch_on_hand)).toBe(20);
    expect(Number(reservationStockPreflight[0].batch_reserved)).toBe(0);
    expect(Number(reservationStockPreflight[0].batch_available)).toBe(20);
    expect(reservationHistoryPreflight).toHaveLength(1);
    expect(Number(reservationHistoryPreflight[0].reservation_count)).toBe(0);
    expect(Number(reservationHistoryPreflight[0].active_reservation_count)).toBe(0);
    expect(reservationAllocationPreflight).toHaveLength(1);
    expect(Number(reservationAllocationPreflight[0].allocation_count)).toBe(0);

    await signIn(pageA, fixture.customerEmail, fixture.customerPassword);

    // Capture the exact database trigger chain in the disposable PostgreSQL 17
    // database so an aggregate/batch mismatch can be tied to installed triggers.
    const reservationTriggerDiagnostics = await sql.unsafe(
      "select n.nspname as schema_name,c.relname as table_name,t.tgname as trigger_name," +
      "pg_catalog.pg_get_triggerdef(t.oid,true) as trigger_definition," +
      "p.proname as function_name,pg_catalog.pg_get_functiondef(p.oid) as function_definition " +
      "from pg_catalog.pg_trigger t " +
      "join pg_catalog.pg_class c on c.oid=t.tgrelid " +
      "join pg_catalog.pg_namespace n on n.oid=c.relnamespace " +
      "join pg_catalog.pg_proc p on p.oid=t.tgfoid " +
      "where n.nspname='public' and c.relname=any($1::text[]) and not t.tgisinternal " +
      "order by c.relname,t.tgname",
      [["inventory_balances","inventory_batches","inventory_movements","customer_item_reservation_batches","customer_item_reservations"]],
    );
    await testInfo.attach("customer-reservation-installed-trigger-chain.json", {
      body: JSON.stringify(reservationTriggerDiagnostics, null, 2),
      contentType: "application/json",
    });
    await pageA.goto("/product/" + fixture.productId);
    const reservationSection = pageA.locator(".sf-detail-reservation");
    await expect(reservationSection.locator("#sf-detail-reservation-title")).toHaveText("حجز الكمية مؤقتاً", { timeout: 30_000 });
    const branchSelect = reservationSection.locator("#customer-reservation-branch");
    await expect(branchSelect).toBeEnabled({ timeout: 30_000 });
    await expect(branchSelect).toHaveValue(fixture.branchId);
    // The generic catalogue stock badge reads the default tenant warehouse, while this
    // reservation is explicitly bound to the separately assigned branch warehouse.
    await expect(pageA.getByText(/تعذر التحقق من الكمية المتاحة لهذا المنتج/)).toBeVisible();
    const reserveButton = reservationSection.getByRole("button", { name: /^احجز/ });
    await expect(reserveButton).toBeEnabled();

    // Read the precise same-tenant, assigned-branch, FEFO-eligible lot predicate used by
    // create_customer_item_reservation immediately before the browser calls the real RPC.
    const eligibleBranchLots = await sql.unsafe(
      "select b.id::text as batch_id,b.organization_id::text,b.product_id::text,b.warehouse_id::text," +
      "w.branch_id::text,b.expiry_date::text,b.quantity_on_hand::text,b.quantity_reserved::text," +
      "b.quantity_available::text " +
      "from public.inventory_batches b " +
      "join public.inventory_balances ib on ib.product_id=b.product_id and ib.warehouse_id=b.warehouse_id " +
      "join public.warehouses w on w.id=b.warehouse_id and w.organization_id=$1::uuid " +
      "where b.organization_id=$1::uuid and b.product_id=$2::uuid and w.branch_id=$3::uuid and w.is_active " +
      "and b.quantity_on_hand>b.quantity_reserved " +
      "and (b.expiry_date is null or b.expiry_date >= (statement_timestamp() at time zone 'UTC')::date) " +
      "order by b.expiry_date asc nulls last,b.received_at,b.id",
      [ORGANIZATION_A, fixture.productId, fixture.branchId],
    );
    await testInfo.attach("assigned-branch-fefo-stock-before-reservation.json", {
      body: JSON.stringify(eligibleBranchLots, null, 2),
      contentType: "application/json",
    });
    expect(
      eligibleBranchLots.reduce((sum, lot) => sum + Number(lot.quantity_available), 0),
      "The selected branch must have at least one non-expired batch matching the reservation RPC's exact FEFO predicate.",
    ).toBeGreaterThanOrEqual(1);

    await pageA.route("**/rest/v1/rpc/create_customer_item_reservation*", async (route) => {
      createCalls += 1;
      const requestBody = route.request().postDataJSON() as Record<string, unknown>;
      if (createCalls === 1) {
        capturedRequests.first = requestBody;
        expect(requestBody.p_product_id).toBe(fixture.productId);
        expect(requestBody.p_branch_id).toBe(fixture.branchId);
        expect(requestBody.p_quantity).toBe(1);
        expect(requestBody.p_unit_name).toBe("carton");
        expect(typeof requestBody.p_idempotency_key).toBe("string");
        expect(String(requestBody.p_idempotency_key)).toMatch(/^[A-Za-z0-9_-]{16,128}$/);

        const committed = await route.fetch();
        const committedBody = await committed.text();
        if (!committed.ok()) {
          const remainingEligibleLots = await sql.unsafe(
            "select b.id::text as batch_id,b.organization_id::text,b.product_id::text,b.warehouse_id::text," +
            "w.branch_id::text,b.expiry_date::text,b.quantity_on_hand::text,b.quantity_reserved::text," +
            "b.quantity_available::text " +
            "from public.inventory_batches b " +
            "join public.inventory_balances ib on ib.product_id=b.product_id and ib.warehouse_id=b.warehouse_id " +
            "join public.warehouses w on w.id=b.warehouse_id and w.organization_id=$1::uuid " +
            "where b.organization_id=$1::uuid and b.product_id=$2::uuid and w.branch_id=$3::uuid and w.is_active " +
            "order by b.expiry_date asc nulls last,b.received_at,b.id",
            [ORGANIZATION_A, fixture.productId, fixture.branchId],
          );
          await testInfo.attach("reservation-rpc-rejection-diagnostic.json", {
            body: JSON.stringify({
              httpStatus: committed.status(),
              rpcBody: committedBody,
              remainingBranchLots: remainingEligibleLots,
            }, null, 2),
            contentType: "application/json",
          });
        }
        expect(
          committed.ok(),
          "The real local reservation RPC must commit before its acknowledgement is hidden. " +
          "HTTP " + committed.status() + ": " + committedBody.slice(0, 1000),
        ).toBe(true);
        const parsed = JSON.parse(committedBody) as unknown;
        expect(parsed && typeof parsed === "object" && !Array.isArray(parsed)).toBe(true);
        const row = parsed as Record<string, unknown>;
        expect(typeof row.reservation_id).toBe("string");
        committedReservationId = String(row.reservation_id);
        expect(committedReservationId).toMatch(UUID);
        expect(row.status).toBe("active");
        expect(row.idempotent_replay).toBe(false);
        await route.fulfill({
          status: 502,
          contentType: "application/json",
          body: JSON.stringify({ message: "P2 simulated lost reservation acknowledgement after commit" }),
        });
        return;
      }
      capturedRequests.replay = requestBody;
      await route.continue();
    });

    await reserveButton.click();
    await expect(reservationSection.getByRole("alert")).toBeVisible({ timeout: 30_000 });
    expect(createCalls).toBe(1);

    const committedRows = await sql.unsafe(
      "select id::text,organization_id::text,customer_id::text,created_by_profile_id::text," +
      "branch_id::text,product_id::text,status,requested_quantity::text,unit_name," +
      "base_units_per_unit,base_quantity::text,expires_at " +
      "from public.customer_item_reservations where id=$1::uuid",
      [committedReservationId],
    );
    expect(committedRows).toHaveLength(1);
    expect(committedRows[0]).toMatchObject({
      id: committedReservationId,
      organization_id: ORGANIZATION_A,
      customer_id: customerId,
      created_by_profile_id: profileId,
      branch_id: fixture.branchId,
      product_id: fixture.productId,
      status: "active",
      requested_quantity: "1.000",
      unit_name: "carton",
      base_units_per_unit: 1,
      base_quantity: "1.000",
    });
    expect(Date.parse(String(committedRows[0].expires_at))).toBeGreaterThan(Date.now());

    const reservedLots = await sql.unsafe(
      "select rb.quantity::text,b.quantity_on_hand::text,b.quantity_reserved::text,b.quantity_available::text " +
      "from public.customer_item_reservation_batches rb " +
      "join public.inventory_batches b on b.id=rb.inventory_batch_id " +
      "where rb.reservation_id=$1::uuid and rb.organization_id=$2::uuid",
      [committedReservationId, ORGANIZATION_A],
    );
    expect(reservedLots).toHaveLength(1);
    expect(reservedLots[0]).toMatchObject({ quantity: "1.000", quantity_reserved: "1.000", quantity_available: "19.000" });
    const aggregateBalances = await sql.unsafe(
      "select quantity_on_hand::text,quantity_reserved::text,quantity_available::text " +
      "from public.inventory_balances where product_id=$1::uuid and warehouse_id=$2::uuid",
      [fixture.productId, fixture.warehouseId],
    );
    expect(aggregateBalances).toHaveLength(1);
    expect(aggregateBalances[0]).toMatchObject({ quantity_on_hand: "20.000", quantity_reserved: "1.000", quantity_available: "19.000" });

    const createdEvents = await sql.unsafe(
      "select event_type,idempotency_key from public.customer_item_reservation_events " +
      "where reservation_id=$1::uuid and event_type='created'",
      [committedReservationId],
    );
    expect(createdEvents).toHaveLength(1);
    expect(createdEvents[0].idempotency_key).toBe(capturedRequests.first?.p_idempotency_key);

    const replayedResponse = pageA.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/rest/v1/rpc/create_customer_item_reservation") &&
      response.status() === 200,
    );
    await expect(reserveButton).toBeEnabled();
    await reserveButton.click();
    const response = await replayedResponse;
    expect(response.ok()).toBe(true);
    expect(createCalls).toBe(2);
    expect(capturedRequests.replay).toEqual(capturedRequests.first);
    const replayed = await response.json() as Record<string, unknown>;
    expect(replayed.reservation_id).toBe(committedReservationId);
    expect(replayed.status).toBe("active");
    expect(replayed.idempotent_replay).toBe(true);
    await expect(reservationSection.getByRole("status").filter({ hasText: "إعادة آمنة للطلب السابق" })).toBeVisible();

    const afterReplay = await sql.unsafe(
      "select count(*)::integer as count from public.customer_item_reservations where branch_id=$1::uuid and customer_id=$2::uuid and product_id=$3::uuid and status='active'",
      [fixture.branchId, customerId, fixture.productId],
    );
    expect(afterReplay[0].count).toBe(1);
    const balanceAfterReplay = await sql.unsafe(
      "select quantity_reserved::text from public.inventory_balances where product_id=$1::uuid and warehouse_id=$2::uuid",
      [fixture.productId, fixture.warehouseId],
    );
    expect(balanceAfterReplay[0].quantity_reserved).toBe("1.000");

    await reservationSection.getByRole("link", { name: "عرض حجوزاتي" }).click();
    await expect(pageA).toHaveURL((url) => url.pathname === "/reservations");
    await expect(pageA.getByRole("heading", { name: "حجوزات الأصناف" })).toBeVisible();
    const customerReservationCard = pageA.locator('[data-reservation-id="' + committedReservationId + '"]');
    await expect(customerReservationCard).toBeVisible();
    await expect(customerReservationCard.getByText("حجز نشط")).toBeVisible();
    await expect(customerReservationCard.getByText("فرع الحجز")).toBeVisible();

    const capturedForeignPayload = capturedRequests.first;
    if (!capturedForeignPayload || typeof capturedForeignPayload !== "object" || Array.isArray(capturedForeignPayload)) {
      throw new Error("The committed reservation request payload was not captured as an object.");
    }
    const verifiedForeignPayload = capturedForeignPayload;
    await signIn(pageB, fixture.foreignEmail, fixture.foreignPassword);
    await pageB.goto("/reservations");
    await expect(pageB.getByRole("heading", { name: "حجوزات الأصناف" })).toBeVisible();
    await expect(pageB.locator("[data-reservation-id]")).toHaveCount(0);
    await testInfo.attach("customer-b-reservations-before-foreign-attempt.png", {
      body: await pageB.screenshot({ fullPage: true }),
      contentType: "image/png",
    });

    const foreignAttempt = await invokeCreateReservationRpc(
      pageB,
      fixture.supabaseUrl,
      fixture.publishableKey,
      verifiedForeignPayload,
    );
    expect(foreignAttempt.status).toBe(403);
    expect(foreignAttempt.body?.code).toBe("42501");
    await pageB.reload();
    await expect(pageB.getByRole("heading", { name: "حجوزات الأصناف" })).toBeVisible();
    await expect(pageB.locator("[data-reservation-id]")).toHaveCount(0);
    await testInfo.attach("customer-b-reservations-after-foreign-denial.png", {
      body: await pageB.screenshot({ fullPage: true }),
      contentType: "image/png",
    });

    // Cancel from the real customer reservation workspace. Let the local RPC
    // commit and release the exact FEFO batch first, then hide only its ACK.
    let cancelCalls = 0;
    const cancellationRequests: {
      first: Record<string, unknown> | null;
      replay: Record<string, unknown> | null;
    } = { first: null, replay: null };
    await pageA.route("**/rest/v1/rpc/cancel_my_customer_item_reservation*", async (route) => {
      cancelCalls += 1;
      const requestBody = route.request().postDataJSON() as Record<string, unknown>;
      if (cancelCalls === 1) {
        cancellationRequests.first = requestBody;
        expect(requestBody.p_reservation_id).toBe(committedReservationId);
        expect(typeof requestBody.p_idempotency_key).toBe("string");
        expect(String(requestBody.p_idempotency_key)).toMatch(/^[A-Za-z0-9_-]{16,128}$/);

        const committed = await route.fetch();
        expect(committed.ok(), "The actual local cancellation RPC must release stock before its acknowledgement is hidden.").toBe(true);
        const parsed = JSON.parse(await committed.text()) as unknown;
        expect(parsed && typeof parsed === "object" && !Array.isArray(parsed)).toBe(true);
        const row = parsed as Record<string, unknown>;
        expect(row.reservation_id).toBe(committedReservationId);
        expect(row.status).toBe("cancelled");
        expect(row.cancelled).toBe(true);
        await route.fulfill({
          status: 502,
          contentType: "application/json",
          body: JSON.stringify({ message: "P2 simulated lost cancellation acknowledgement after commit" }),
        });
        return;
      }
      cancellationRequests.replay = requestBody;
      await route.continue();
    });

    const ownedReservationCard = pageA.locator('[data-reservation-id="' + committedReservationId + '"]');
    await expect(ownedReservationCard.getByRole("button", { name: "إلغاء الحجز" })).toBeEnabled();
    await ownedReservationCard.getByRole("button", { name: "إلغاء الحجز" }).click();
    const cancellationAlert = pageA.getByRole("alert");
    await expect(cancellationAlert).toContainText("تعذر تأكيد إلغاء الحجز؛ أعد المحاولة.");
    await expect(cancellationAlert.getByRole("button", { name: "إعادة محاولة الإلغاء" })).toBeVisible();
    expect(cancelCalls).toBe(1);

    const afterLostCancelAck = await sql.unsafe(
      "select status from public.customer_item_reservations where id=$1::uuid",
      [committedReservationId],
    );
    expect(afterLostCancelAck).toEqual([{ status: "cancelled" }]);
    const releasedBalance = await sql.unsafe(
      "select quantity_on_hand::text,quantity_reserved::text,quantity_available::text " +
      "from public.inventory_balances where product_id=$1::uuid and warehouse_id=$2::uuid",
      [fixture.productId, fixture.warehouseId],
    );
    expect(releasedBalance).toHaveLength(1);
    expect(releasedBalance[0]).toMatchObject({
      quantity_on_hand: "20.000",
      quantity_reserved: "0.000",
      quantity_available: "20.000",
    });

    const cancellationReplayResponse = pageA.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/rest/v1/rpc/cancel_my_customer_item_reservation") &&
      response.status() === 200,
    );
    await pageA.getByRole("button", { name: "إعادة محاولة الإلغاء" }).click();
    const cancellationResponse = await cancellationReplayResponse;
    expect(cancellationResponse.ok()).toBe(true);
    expect(cancelCalls).toBe(2);
    expect(cancellationRequests.replay).toEqual(cancellationRequests.first);
    const cancellationReplay = await cancellationResponse.json() as Record<string, unknown>;
    expect(cancellationReplay).toMatchObject({
      reservation_id: committedReservationId,
      status: "cancelled",
      cancelled: true,
    });
    await expect(pageA.getByRole("status").filter({ hasText: "أكد الخادم إلغاء الحجز وتحرير الكمية." })).toBeVisible();
    await expect(ownedReservationCard.getByText("ملغى")).toBeVisible();
    await expect(ownedReservationCard.getByRole("button", { name: "إلغاء الحجز" })).toHaveCount(0);

    const reservationEvents = await sql.unsafe(
      "select event_type,idempotency_key,result->>'status' as result_status " +
      "from public.customer_item_reservation_events where reservation_id=$1::uuid " +
      "order by created_at,id",
      [committedReservationId],
    );
    expect(reservationEvents).toHaveLength(2);
    expect(reservationEvents.map((row) => row.event_type)).toEqual(["created", "cancelled"]);
    expect(reservationEvents[1].idempotency_key).toBe(cancellationRequests.first?.p_idempotency_key);
    expect(reservationEvents[1].result_status).toBe("cancelled");

    const releasedLots = await sql.unsafe(
      "select rb.quantity::text,b.quantity_reserved::text,b.quantity_available::text " +
      "from public.customer_item_reservation_batches rb " +
      "join public.inventory_batches b on b.id=rb.inventory_batch_id " +
      "where rb.reservation_id=$1::uuid and rb.organization_id=$2::uuid",
      [committedReservationId, ORGANIZATION_A],
    );
    expect(releasedLots).toHaveLength(1);
    expect(releasedLots[0]).toMatchObject({
      quantity: "1.000",
      quantity_reserved: "0.000",
      quantity_available: "20.000",
    });

    const finalRows = await sql.unsafe(
      "select id::text,organization_id::text,customer_id::text,branch_id::text,status " +
      "from public.customer_item_reservations where branch_id=$1::uuid and product_id=$2::uuid",
      [fixture.branchId, fixture.productId],
    );
    expect(finalRows).toHaveLength(1);
    expect(finalRows[0]).toMatchObject({
      id: committedReservationId,
      organization_id: ORGANIZATION_A,
      customer_id: customerId,
      branch_id: fixture.branchId,
      status: "cancelled",
    });
    const finalBalance = await sql.unsafe(
      "select quantity_reserved::text from public.inventory_balances where product_id=$1::uuid and warehouse_id=$2::uuid",
      [fixture.productId, fixture.warehouseId],
    );
    expect(finalBalance).toHaveLength(1);
    expect(finalBalance[0].quantity_reserved).toBe("0.000");
  } finally {
    await contextA.close();
    await contextB.close();
    await sql.end({ timeout: 5 });
  }
});
