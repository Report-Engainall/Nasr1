import { test, expect, type Page } from "@playwright/test";
import postgres from "postgres";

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
  expect(token, "The authenticated customer session must provide a persisted access token.").toBeTruthy();
  return token!;
}

async function invokeSaveRpc(
  page: Page,
  supabaseUrl: string,
  publishableKey: string,
  requestBody: Record<string, unknown>,
): Promise<{ status: number; body: Record<string, unknown> | string | null }> {
  const token = await accessToken(page);
  return page.evaluate(async ({ url, key, access, body }) => {
    const response = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/save_customer_order_shopping_list", {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + access,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = await response.text();
    let parsed: unknown = null;
    try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = raw; }
    return {
      status: response.status,
      body: parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed as Record<string, unknown>
        : typeof parsed === "string" ? parsed : null,
    };
  }, { url: supabaseUrl, key: publishableKey, access: token, body: requestBody });
}

function localOnlyGuard() {
  const values = {
    baseUrl: process.env.E2E_BASE_URL ?? "",
    sourceSha: process.env.E2E_SOURCE_SHA ?? "",
    customerEmail: process.env.E2E_EMAIL ?? "",
    customerPassword: process.env.E2E_PASSWORD ?? "",
    foreignEmail: process.env.E2E_EMAIL_B ?? "",
    foreignPassword: process.env.E2E_PASSWORD_B ?? "",
    sourceOrderId: process.env.E2E_SHOPPING_LIST_ORDER_ID ?? "",
    sourceOrderNumber: process.env.E2E_SHOPPING_LIST_ORDER_NUMBER ?? "",
    databaseUrl: process.env.TEST_DATABASE_URL ?? "",
    supabaseUrl: process.env.SUPABASE_URL ?? "",
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY ?? "",
  };
  if (Object.values(values).some((value) => !value)) {
    throw new Error("The isolated P2 local customer, foreign tenant, source order and PostgreSQL fixtures are required.");
  }
  const preview = new URL(values.baseUrl);
  const database = new URL(values.databaseUrl);
  const supabase = new URL(values.supabaseUrl);
  if (!["localhost", "127.0.0.1"].includes(preview.hostname) || preview.port !== "4173" ||
      !/^[0-9a-f]{40}$/.test(values.sourceSha) ||
      !["localhost", "127.0.0.1"].includes(database.hostname) ||
      !database.port || database.port === "5432" || database.port === "6543" ||
      !["localhost", "127.0.0.1"].includes(supabase.hostname) ||
      supabase.protocol !== "http:" || supabase.port !== "54321" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(values.sourceOrderId)) {
    throw new Error("Customer shopping-list browser proof is restricted to the exact SHA and isolated local Supabase/PostgreSQL 17 fixture.");
  }
  return values;
}

test("customer saves an order as one source-linked shopping list with lost-response replay, conflict rejection and tenant denial", async ({ browser }, testInfo) => {
  test.setTimeout(6 * 60 * 1000);
  const fixture = localOnlyGuard();
  const orderId = fixture.sourceOrderId;
  const listName = "مشتريات من الطلب " + fixture.sourceOrderNumber;
  const sql = postgres(fixture.databaseUrl, { max: 1, prepare: false, idle_timeout: 5 });
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  let saveCalls = 0;
  let firstRequest: Record<string, unknown> | null = null;
  let replayRequest: Record<string, unknown> | null = null;
  let committedListId = "";

  try {
    await signIn(pageA, fixture.customerEmail, fixture.customerPassword);
    await pageA.goto("/orders/" + orderId);
    const saveButton = pageA.getByRole("button", { name: "حفظ الطلب كقائمة مشتريات" });
    await expect(saveButton).toBeEnabled({ timeout: 30_000 });

    await pageA.route("**/rest/v1/rpc/save_customer_order_shopping_list*", async (route) => {
      saveCalls += 1;
      const request = route.request().postDataJSON() as Record<string, unknown>;
      if (saveCalls === 1) {
        firstRequest = request;
        expect(request.p_source_order_id).toBe(orderId);
        expect(request.p_name).toBe(listName);

        // Let the real local RPC commit, then hide only its response from the browser.
        const committed = await route.fetch();
        expect(committed.ok(), "The actual local RPC must commit before its acknowledgement is hidden.").toBe(true);
        const parsed = JSON.parse(await committed.text()) as unknown;
        committedListId = typeof parsed === "string" ? parsed : "";
        expect(committedListId).toMatch(/^[0-9a-f-]{36}$/i);
        await route.fulfill({
          status: 502,
          contentType: "application/json",
          body: JSON.stringify({ message: "P2 simulated lost acknowledgement after shopping list commit" }),
        });
        return;
      }
      replayRequest = request;
      await route.continue();
    });

    await saveButton.click();
    const saveFailure = pageA.getByRole("alert").filter({
      hasText: /تعذر حفظ قائمة المشتريات المرتبطة بالطلب|تعذر تأكيد قائمة المشتريات/,
    });
    await expect(saveFailure).toContainText(/تعذر حفظ قائمة المشتريات المرتبطة بالطلب|تعذر تأكيد قائمة المشتريات/, { timeout: 30_000 });
    expect(saveCalls).toBe(1);

    const committedRows = await sql.unsafe(
      "select id::text, organization_id::text, customer_id::text, source_order_id::text " +
      "from public.customer_shopping_lists where source_order_id=$1::uuid",
      [orderId],
    );
    expect(committedRows).toHaveLength(1);
    expect(committedRows[0].id).toBe(committedListId);
    const committedItems = await sql.unsafe(
      "select product_id::text, quantity, unit_name, base_units_per_unit " +
      "from public.customer_shopping_list_items where list_id=$1::uuid",
      [committedListId],
    );
    expect(committedItems).toHaveLength(1);
    expect(committedItems[0]).toMatchObject({ quantity: 2, unit_name: "carton", base_units_per_unit: 1 });

    const confirmedSave = pageA.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/rest/v1/rpc/save_customer_order_shopping_list") &&
      response.status() === 200,
    );
    const persistedListRead = pageA.waitForResponse((response) =>
      new URL(response.url()).pathname.endsWith("/rest/v1/rpc/list_customer_shopping_lists") &&
      response.status() === 200,
    );
    await expect(saveButton, "A lost acknowledgement must leave the same source order retryable.").toBeEnabled();
    await saveButton.click();

    const [saveResponse, listResponse] = await Promise.all([confirmedSave, persistedListRead]);
    expect(saveCalls).toBe(2);
    const replayedId = await saveResponse.json();
    expect(replayedId).toBe(committedListId);
    expect(replayRequest).toEqual(firstRequest);
    const visibleLists = await listResponse.json() as Array<{ id?: unknown; name?: unknown }>;
    expect(Array.isArray(visibleLists)).toBe(true);
    expect(visibleLists.some((list) => list.id === committedListId && list.name === listName)).toBe(true);
    await expect(pageA.locator('[role="status"]').filter({
      hasText: "تم حفظ قائمة المشتريات المرتبطة بالطلب " + fixture.sourceOrderNumber,
    })).toBeVisible();
    await pageA.getByRole("link", { name: "فتح قوائم المشتريات" }).click();
    await expect(pageA).toHaveURL((url) => url.pathname === "/reorder");
    await expect(pageA.getByRole("tab", { name: "قوائم المشتريات والدورات" })).toHaveAttribute("aria-selected", "true");
    await expect(pageA.getByRole("heading", { name: "قوائم المشتريات والطلبات الدورية" })).toBeVisible();
    await expect(pageA.getByText(listName, { exact: true })).toBeVisible();

    const sourceOrderPayload: unknown = firstRequest;
    if (!sourceOrderPayload || typeof sourceOrderPayload !== "object" || Array.isArray(sourceOrderPayload)) {
      throw new Error("The first committed customer request was not captured as a valid object.");
    }
    const capturedSourceOrderPayload = sourceOrderPayload as Record<string, unknown>;
    // A different payload for the same source order must fail closed, not create a second list.
    const beforeConflict = await pageA.screenshot({ fullPage: true });
    await testInfo.attach("customer-a-list-before-conflicting-replay.png", {
      body: beforeConflict,
      contentType: "image/png",
    });
    const conflict = await invokeSaveRpc(
      pageA,
      fixture.supabaseUrl,
      fixture.publishableKey,
      { ...capturedSourceOrderPayload, p_name: listName + " تعديل" },
    );
    expect(conflict.status).toBe(409);
    expect((conflict.body as Record<string, unknown> | null)?.code).toBe("23505");
    expect(String((conflict.body as Record<string, unknown> | null)?.message ?? ""))
      .toContain("different request");
    await expect(pageA.getByText(listName, { exact: true })).toBeVisible();
    await testInfo.attach("customer-a-list-after-conflicting-replay.png", {
      body: await pageA.screenshot({ fullPage: true }),
      contentType: "image/png",
    });

    // The same source order is not addressable from a different approved customer tenant.
    await signIn(pageB, fixture.foreignEmail, fixture.foreignPassword);
    await pageB.goto("/shopping-lists");
    await expect(pageB.getByRole("heading", { name: "قوائم المشتريات والطلبات الدورية" })).toBeVisible();
    await expect(pageB.getByText(listName, { exact: true })).toHaveCount(0);
    await testInfo.attach("customer-b-before-foreign-order-denial.png", {
      body: await pageB.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
    const foreignAttempt = await invokeSaveRpc(
      pageB,
      fixture.supabaseUrl,
      fixture.publishableKey,
      capturedSourceOrderPayload,
    );
    expect(foreignAttempt.status).toBe(403);
    expect((foreignAttempt.body as Record<string, unknown> | null)?.code).toBe("42501");
    await pageB.reload();
    await expect(pageB.getByRole("heading", { name: "قوائم المشتريات والطلبات الدورية" })).toBeVisible();
    await expect(pageB.getByText(listName, { exact: true })).toHaveCount(0);
    await testInfo.attach("customer-b-after-foreign-order-denial.png", {
      body: await pageB.screenshot({ fullPage: true }),
      contentType: "image/png",
    });

    const finalRows = await sql.unsafe(
      "select id::text, organization_id::text, customer_id::text, source_order_id::text " +
      "from public.customer_shopping_lists where source_order_id=$1::uuid",
      [orderId],
    );
    expect(finalRows).toHaveLength(1);
    expect(finalRows[0].id).toBe(committedListId);
    expect(finalRows[0].organization_id).toBe("a0000000-0000-0000-0000-000000000001");
    const finalItemCount = await sql.unsafe(
      "select count(*)::integer as count from public.customer_shopping_list_items where list_id=$1::uuid",
      [committedListId],
    );
    expect(finalItemCount[0].count).toBe(1);
  } finally {
    await contextA.close();
    await contextB.close();
    await sql.end({ timeout: 5 });
  }
});
