import { createHash, randomUUID } from "node:crypto";
import { appendFile } from "node:fs/promises";
import postgres from "postgres";

const apiUrl = requiredEnv("SUPABASE_URL");
const publishableKey = requiredEnv("SUPABASE_PUBLISHABLE_KEY");
const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
const connectionString = requiredEnv("TEST_DATABASE_URL");
const githubEnv = requiredEnv("GITHUB_ENV");

// Keep fixtures local-only. The P2 workflow allocates a free PostgreSQL host port
// per run; accept that explicit loopback port instead of hard-coding a collision-prone value.
const api = new URL(apiUrl);
const database = new URL(connectionString);
const databasePortIsValid = /^[1-9][0-9]{0,4}$/.test(database.port) && Number(database.port) <= 65535;
if (
  api.protocol !== "http:" ||
  !["localhost", "127.0.0.1"].includes(api.hostname) ||
  api.port !== "54321" ||
  !["localhost", "127.0.0.1"].includes(database.hostname) ||
  !databasePortIsValid
) {
  throw new Error("P2 browser fixtures require local Supabase at 127.0.0.1:54321 and a valid explicit PostgreSQL port on loopback.");
}

const organizationId = "a0000000-0000-0000-0000-000000000001";
const foreignOrganizationId = "a1111111-1111-4111-8111-111111111111";
const productId = "a1000000-0000-0000-0000-000000000001";
const checkoutProductId = randomUUID();
const reservationProductId = randomUUID();
const foreignProductId = "a1000000-0000-0000-0000-000000000002";
const preferredWarehouseId = "d0000000-0000-0000-0000-000000000001";
const runKey = (process.env.GITHUB_RUN_ID || "local") + "-" + randomUUID().slice(0, 8);
const passwordA = randomUUID().replaceAll("-", "") + "Aa1!";
const passwordB = randomUUID().replaceAll("-", "") + "Bb2!";
const managerPassword = randomUUID().replaceAll("-", "") + "Mm3!";
const staffPassword = randomUUID().replaceAll("-", "") + "St4!";
const adminPassword = randomUUID().replaceAll("-", "") + "Ad5!";
const accountantPassword = randomUUID().replaceAll("-", "") + "Ac4!";
const customerManagerPassword = randomUUID().replaceAll("-", "") + "Cm4!";
const customerAssetId = randomUUID();
const foreignCustomerAssetId = randomUUID();
const customerAssetName = "P2 Local E2E Service Asset " + runKey;
const customerAssetSerial = "P2-SVC-" + runKey.replaceAll("-", "").slice(-16).toUpperCase();
const foreignCustomerAssetName = "P2 Local E2E Foreign Service Asset " + runKey;
const foreignCustomerAssetSerial = "P2-FOR-SVC-" + runKey.replaceAll("-", "").slice(-14).toUpperCase();
const emailA = "p2.local.e2e.a." + runKey + "@example.test";
const emailB = "p2.local.e2e.b." + runKey + "@example.test";
const managerEmail = "p2.local.e2e.manager." + runKey + "@example.test";
const staffEmail = "p2.local.e2e.staff." + runKey + "@example.test";
const adminEmail = "p2.local.e2e.admin." + runKey + "@example.test";
const accountantEmail = "p2.local.e2e.accountant." + runKey + "@example.test";
const customerManagerEmail = "p2.local.e2e.customer-manager." + runKey + "@example.test";
const customerManagerTargetName = "P2 Local E2E Invite Target";
const customerManagerTargetEmail = "p2.local.e2e.invite." + runKey + "@example.test";
const companyMemberPassword = randomUUID().replaceAll("-", "") + "Cc4!";
const companyMemberEmail = "p2.local.e2e.member." + runKey + "@example.test";
const expiredInvitationToken = randomUUID().replaceAll("-", "") + randomUUID().replaceAll("-", "");
const expiredInvitationId = randomUUID();
const returnOrderId = randomUUID();
const returnOrderNumber = "P2-RET-" + runKey.replaceAll("-", "").slice(-12).toUpperCase();
const shoppingListOrderId = randomUUID();
const shoppingListOrderNumber = "P2-SL-" + runKey.replaceAll("-", "").slice(-12).toUpperCase();
const returnInvoiceNumber = "INV-" + returnOrderNumber;
const returnItemName = "P2 Playwright Return Item";
const amendmentOrderId = randomUUID();
const amendmentOrderNumber = "P2-AMD-" + runKey.replaceAll("-", "").slice(-12).toUpperCase();
let amendmentOrderItemId = "";
const multiReceiptSuffix = runKey.replaceAll("-", "").slice(-12).toUpperCase();
const multiReceiptInvoiceANumber = "P2-MR-A-" + multiReceiptSuffix;
const multiReceiptInvoiceBNumber = "P2-MR-B-" + multiReceiptSuffix;
const multiReceiptOrderAId = randomUUID();
const multiReceiptOrderBId = randomUUID();
const multiReceiptInvoiceAId = randomUUID();
const multiReceiptInvoiceBId = randomUUID();

let purchaseSupplierId = "";
let purchaseSupplierCode = "";
let purchaseSupplierName = "";
let purchaseWarehouse = null;
let purchaseProduct = null;
let customerCatalogContextWarehouseId = "";

const db = postgres(connectionString, { max: 2, prepare: false, idle_timeout: 5 });

async function signInLocal(email, password, expectedUserId) {
  const response = await fetch(new URL("/auth/v1/token?grant_type=password", api), {
    method: "POST",
    headers: { apikey: publishableKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || typeof body?.access_token !== "string") {
    throw new Error("Local Supabase administrator sign-in failed (HTTP " + response.status + ").");
  }
  const parts = body.access_token.split(".");
  if (parts.length !== 3) throw new Error("Local Supabase issued a malformed administrator JWT.");
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (claims.sub !== expectedUserId || typeof claims.session_id !== "string") {
    throw new Error("Local Supabase administrator JWT is missing the expected session identity.");
  }
  return claims;
}

async function signInLocalAccessToken(email, password, expectedUserId) {
  const response = await fetch(new URL("/auth/v1/token?grant_type=password", api), {
    method: "POST",
    headers: { apikey: publishableKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || typeof body?.access_token !== "string") {
    throw new Error("The local customer session could not be established for tenant-context fixture verification (HTTP " + response.status + ").");
  }
  const parts = body.access_token.split(".");
  if (parts.length !== 3) {
    throw new Error("Local Supabase issued a malformed customer JWT during fixture verification.");
  }
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (claims.sub !== expectedUserId || typeof claims.session_id !== "string") {
    throw new Error("The local customer JWT does not match the expected isolated customer identity.");
  }
  return body.access_token;
}

async function callCustomerRpc(accessToken, functionName, parameters) {
  const response = await fetch(new URL("/rest/v1/rpc/" + functionName, api), {
    method: "POST",
    headers: {
      apikey: publishableKey,
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(parameters),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error("The isolated customer RPC " + functionName + " failed during fixture verification (HTTP " + response.status + ").");
  }
  return payload;
}

async function createConfirmedUser(email, password, fullName) {
  const response = await fetch(new URL("/auth/v1/admin/users", api), {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: "Bearer " + serviceRoleKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body || typeof body.id !== "string") {
    throw new Error("Local Supabase Auth could not create a confirmed E2E user (HTTP " + response.status + ").");
  }
  return body.id;
}

async function main() {
  // Mask every ephemeral identity/credential before the next Actions step echoes inherited env.
  for (const value of [emailA, passwordA, emailB, passwordB, managerEmail, managerPassword, staffEmail, staffPassword, adminEmail, adminPassword, accountantEmail, accountantPassword, customerManagerEmail, customerManagerPassword, customerManagerTargetEmail, companyMemberEmail, companyMemberPassword, expiredInvitationToken, apiUrl, publishableKey, serviceRoleKey, connectionString]) {
    process.stdout.write("::add-mask::" + value + String.fromCharCode(10));
  }
  const userAId = await createConfirmedUser(emailA, passwordA, "P2 Local E2E Customer A");
  const userBId = await createConfirmedUser(emailB, passwordB, "P2 Local E2E Customer B");
  const managerUserId = await createConfirmedUser(managerEmail, managerPassword, "P2 Local E2E Manager");
  const staffUserId = await createConfirmedUser(staffEmail, staffPassword, "P2 Local E2E Staff");
  const adminUserId = await createConfirmedUser(adminEmail, adminPassword, "P2 Local E2E Administrator");
  const adminJwtClaims = await signInLocal(adminEmail, adminPassword, adminUserId);
  const accountantUserId = await createConfirmedUser(accountantEmail, accountantPassword, "P2 Local E2E Accountant");
  const companyMemberUserId = await createConfirmedUser(companyMemberEmail, companyMemberPassword, "P2 Local E2E Company Member");
  const customerManagerUserId = await createConfirmedUser(customerManagerEmail, customerManagerPassword, "P2 Local E2E Customer Manager");
  let profileAId;
  let profileBId;
  let managerProfileId;
  let staffProfileId;
  let adminProfileId;
  let accountantProfileId;
  let companyMemberProfileId;
  let customerManagerProfileId;
  let returnReceivableAccountId;
  let returnRevenueAccountId;
  const suffix = runKey.replaceAll("-", "").slice(-12);
  const reservationBranchId = randomUUID();
  const reservationWarehouseId = randomUUID();
  const reservationBranchName = "ZZ P2 Local E2E Reservation Branch " + suffix.toUpperCase();
  const reservationBranchCode = "P2RSV" + suffix.toUpperCase();
  const reservationWarehouseCode = "P2RSVW" + suffix.toUpperCase();

  await db.begin(async (rawTransaction) => {
    // Preserve the original SQL failure while identifying the exact fixture statement.
    // Parameter values are intentionally never logged.
    const tx = {
      unsafe: (query, parameters = []) => rawTransaction.unsafe(query, parameters).catch((cause) => {
        const statement = String(query).replace(/\\s+/g, " ").slice(0, 240);
        const message = String(cause?.message ?? cause);
        throw new Error("P2_LOCAL_E2E_SQL_FAILED [" + statement + "]: " + message);
      }),
    };
    const tenant = await tx.unsafe(
      "select id from public.organizations where id=$1::uuid and is_active=true",
      [organizationId],
    );
    if (tenant.length !== 1) {
      throw new Error("Expected the canonical seeded storefront organization to exist and be active after local migrations.");
    }

    await tx.unsafe(
      "insert into public.organizations(id,name,currency) values($1::uuid,'P2 Local E2E Foreign Organization','YER') " +
      "on conflict(id) do update set name=excluded.name,currency=excluded.currency,is_active=true",
      [foreignOrganizationId],
    );

    const upsertProfile = async (authUserId, tenantId, fullName, email) => {
      const existing = await tx.unsafe(
        "select id from public.profiles where auth_user_id=$1::uuid order by id limit 1",
        [authUserId],
      );
      if (existing.length) {
        await tx.unsafe(
          "update public.profiles set organization_id=$2::uuid,full_name=$3,email=$4,is_active=true where id=$1::uuid",
          [existing[0].id, tenantId, fullName, email],
        );
        return existing[0].id;
      }
      const id = randomUUID();
      await tx.unsafe(
        "insert into public.profiles(id,auth_user_id,organization_id,full_name,email,is_active) values($1::uuid,$2::uuid,$3::uuid,$4,$5,true)",
        [id, authUserId, tenantId, fullName, email],
      );
      return id;
    };
    profileAId = await upsertProfile(userAId, organizationId, "P2 Local E2E Customer A", emailA);
    profileBId = await upsertProfile(userBId, foreignOrganizationId, "P2 Local E2E Customer B", emailB);
    managerProfileId = await upsertProfile(managerUserId, organizationId, "P2 Local E2E Manager", managerEmail);
    staffProfileId = await upsertProfile(staffUserId, organizationId, "P2 Local E2E Staff", staffEmail);
    adminProfileId = await upsertProfile(adminUserId, organizationId, "P2 Local E2E Administrator", adminEmail);
    accountantProfileId = await upsertProfile(accountantUserId, organizationId, "P2 Local E2E Accountant", accountantEmail);
    companyMemberProfileId = await upsertProfile(companyMemberUserId, organizationId, "P2 Local E2E Company Member", companyMemberEmail);
    customerManagerProfileId = await upsertProfile(customerManagerUserId, organizationId, "P2 Local E2E Customer Manager", customerManagerEmail);
    await tx.unsafe(
      "insert into public.user_roles(profile_id,role) values($1::uuid,'customer'),($2::uuid,'customer'),($3::uuid,'manager'),($4::uuid,'customer'),($5::uuid,'customer_manager'),($6::uuid,'accountant'),($7::uuid,'admin'),($8::uuid,'staff') " +
      "on conflict(profile_id,role) do nothing",
      [profileAId, profileBId, managerProfileId, companyMemberProfileId, customerManagerProfileId, accountantProfileId, adminProfileId, staffProfileId],
    );
    // Auth signup provisions a default customer role. Internal E2E identities must
    // be role-exclusive so the customer/staff boundary is tested against distinct
    // accounts instead of synthetic dual-role profiles.
    await tx.unsafe(
      "delete from public.user_roles where role='customer' and profile_id=any($1::uuid[])",
      [[managerProfileId, staffProfileId, adminProfileId, accountantProfileId, customerManagerProfileId]],
    );
    await tx.unsafe(
      "insert into public.customers(" +
      "organization_id,profile_id,customer_code,business_name,contact_name,phone,email,tier,credit_limit,current_balance,status,approved_at" +
      ") values " +
      "($1::uuid,$2::uuid,$3,$4,$5,$6,$7,'wholesale',0,0,'approved',pg_catalog.now())," +
      "($8::uuid,$9::uuid,$10,$11,$12,$13,$14,'retail',0,0,'approved',pg_catalog.now())",
      [
        organizationId, profileAId, "P2E2EA" + suffix, "P2 Local E2E Customer A", "P2 Local E2E Customer A",
        "771234567", emailA,
        foreignOrganizationId, profileBId, "P2E2EB" + suffix, "P2 Local E2E Customer B", "P2 Local E2E Customer B",
        "771234568", emailB,
      ],
    );

    await tx.unsafe(
      "insert into public.customers(organization_id,profile_id,customer_code,business_name,contact_name,phone,email,tier,credit_limit,current_balance,status,approved_at) " +
      "values($1::uuid,NULL,$2,$3,$4,$5,$6,'retail',0,0,'approved',pg_catalog.now())",
      [organizationId, "P2E2EI" + suffix, customerManagerTargetName, customerManagerTargetName, "771234569", customerManagerTargetEmail],
    );

    const customerAssets = await tx.unsafe(
      "select id,organization_id,profile_id from public.customers " +
      "where (organization_id=$1::uuid and profile_id=$2::uuid) " +
      "or (organization_id=$3::uuid and profile_id=$4::uuid) order by organization_id",
      [organizationId, profileAId, foreignOrganizationId, profileBId],
    );
    if (customerAssets.length !== 2 || !customerAssets.some((row) => row.profile_id === profileAId) ||
        !customerAssets.some((row) => row.profile_id === profileBId)) {
      throw new Error("The local customer asset service acceptance requires two verified tenant-owned customers.");
    }
    const customerA = customerAssets.find((row) => row.profile_id === profileAId);
    const customerB = customerAssets.find((row) => row.profile_id === profileBId);
    await tx.unsafe(
      "insert into public.customer_assets(" +
      "id,organization_id,customer_id,asset_name,manufacturer,model,serial_number," +
      "warranty_provider,warranty_reference,warranty_start_date,warranty_end_date,status,created_by,updated_by" +
      ") values " +
      "($1::uuid,$2::uuid,$3::uuid,$4,$5,$6,$7,$8,$9,$10::date,$11::date,'active',$12::uuid,$12::uuid)," +
      "($13::uuid,$14::uuid,$15::uuid,$16,$17,$18,$19,$20,$21,$22::date,$23::date,'active',$24::uuid,$24::uuid)",
      [
        customerAssetId, organizationId, customerA.id, customerAssetName, "P2 Local Appliance Maker", "Model-SVC-A", customerAssetSerial,
        "P2 Local Warranty Provider", "P2-WR-" + suffix, "2026-01-01", "2027-01-01", profileAId,
        foreignCustomerAssetId, foreignOrganizationId, customerB.id, foreignCustomerAssetName, "P2 Foreign Appliance Maker", "Model-SVC-B", foreignCustomerAssetSerial,
        "P2 Foreign Warranty Provider", "P2-FOR-WR-" + suffix, "2026-01-01", "2027-01-01", profileBId,
      ],
    );
    const seededCustomerAssets = await tx.unsafe(
      "select id,organization_id,customer_id,asset_name,serial_number,status from public.customer_assets " +
      "where id=any($1::uuid[]) order by organization_id",
      [[customerAssetId, foreignCustomerAssetId]],
    );
    if (seededCustomerAssets.length !== 2 || seededCustomerAssets.some((asset) => asset.status !== "active") ||
        seededCustomerAssets[0].organization_id === seededCustomerAssets[1].organization_id) {
      throw new Error("The local customer asset service fixtures are missing, inactive or not tenant-isolated.");
    }

    const expiredInvitationRows = await tx.unsafe(
      "insert into public.customer_company_invitations(id,organization_id,customer_id,invited_email,member_role,token_hash,status,invited_by,expires_at) " +
      "select $1::uuid,c.organization_id,c.id,$4::text,'viewer',$5::text,'pending',$2::uuid,pg_catalog.now()-interval '1 second' " +
      "from public.customers c where c.organization_id=$3::uuid and c.profile_id=$2::uuid and c.status='approved' returning id",
      [expiredInvitationId, profileAId, organizationId, companyMemberEmail, createHash("md5").update(expiredInvitationToken).digest("hex")],
    );
    if (expiredInvitationRows.length !== 1) {
      throw new Error("The isolated company expiry browser test requires one customer-owned expired invitation.");
    }

    // Demo-seed sanitation intentionally removes demo catalogue rows. Recreate only
    // deterministic P2 test fixtures in this local-only database. Loopback endpoint
    // validation above rejects hosted Supabase and non-local PostgreSQL before this point.
    await tx.unsafe(
      "insert into public.warehouses(id,organization_id,branch_id,name,code,is_active) " +
      "values($1::uuid,$2::uuid,NULL,'P2 Local E2E Warehouse','P2-LOCAL-E2E',true) " +
      "on conflict(id) do nothing",
      [preferredWarehouseId, organizationId],
    );
    const warehouses = await tx.unsafe(
      "select id,organization_id,name,code from public.warehouses " +
      "where id=$1::uuid and organization_id=$2::uuid and is_active=true and code='P2-LOCAL-E2E'",
      [preferredWarehouseId, organizationId],
    );
    if (warehouses.length !== 1) {
      throw new Error("The isolated P2 warehouse fixture is missing, inactive, or owned by another tenant.");
    }
    purchaseWarehouse = warehouses[0];

    // Keep the manager's stock-count assignment isolated from the two deliberately
    // unassigned warehouses used by the negative/positive RLS authorization test.
    const unassignedWarehouseIds = [
      "d0000000-0000-0000-0000-000000000002",
      "d0000000-0000-0000-0000-000000000003",
    ];
    await tx.unsafe(
      "insert into public.warehouses(id,organization_id,branch_id,name,code,is_active) values " +
      "($1::uuid,$2::uuid,NULL,'P2 Unassigned RLS Warehouse A','P2-LOCAL-RLS-A',true)," +
      "($3::uuid,$2::uuid,NULL,'P2 Unassigned RLS Warehouse B','P2-LOCAL-RLS-B',true) " +
      "on conflict(id) do nothing",
      [unassignedWarehouseIds[0], organizationId, unassignedWarehouseIds[1]],
    );
    const unassignedWarehouses = await tx.unsafe(
      "select id::text,organization_id::text,code from public.warehouses " +
      "where id=any($1::uuid[]) and organization_id=$2::uuid and is_active=true " +
      "and code in ('P2-LOCAL-RLS-A','P2-LOCAL-RLS-B') order by id",
      [unassignedWarehouseIds, organizationId],
    );
    if (unassignedWarehouses.length !== 2 ||
        unassignedWarehouses.some((warehouse) => !unassignedWarehouseIds.includes(warehouse.id))) {
      throw new Error("The isolated unassigned-warehouse RLS fixtures are missing or tenant-mismatched.");
    }

    // The seed-removal migration deliberately disables public publication and clears
    // its warehouse. Re-enable it only in this disposable local P2 database, and only
    // against the canonical organization + verified fixture warehouse created above.
    const publication = await tx.unsafe(
      "update public.storefront_publication_config as config " +
      "set warehouse_id=$2::uuid,is_enabled=true,updated_at=pg_catalog.clock_timestamp() " +
      "where config.singleton=true and config.organization_id=$1::uuid " +
      "and exists (select 1 from public.warehouses w where w.id=$2::uuid " +
      "and w.organization_id=$1::uuid and w.is_active=true and w.code='P2-LOCAL-E2E') " +
      "returning config.organization_id,config.warehouse_id,config.is_enabled",
      [organizationId, preferredWarehouseId],
    );
    if (
      publication.length !== 1 ||
      publication[0].organization_id !== organizationId ||
      publication[0].warehouse_id !== preferredWarehouseId ||
      publication[0].is_enabled !== true
    ) {
      throw new Error("The local P2 publication singleton did not bind to the verified tenant warehouse; refusing storefront setup.");
    }

    await tx.unsafe(
      "insert into public.products(" +
      "id,organization_id,category_id,name,item_code,barcode,description,unit,base_price,cost_price,min_stock,status" +
      ") values($1::uuid,$2::uuid,NULL,'P2 Local E2E Product','P2-LOCAL-E2E-001',NULL," +
      "'Non-production fixture for isolated GitHub Actions acceptance','carton',38500,0,0,'active') " +
      "on conflict(id) do nothing",
      [productId, organizationId],
    );
    const product = await tx.unsafe(
      "select id,organization_id,item_code,name,unit,status from public.products " +
      "where id=$1::uuid and organization_id=$2::uuid and item_code='P2-LOCAL-E2E-001' and status='active'",
      [productId, organizationId],
    );
    if (product.length !== 1) {
      throw new Error("The isolated P2 product fixture is missing, inactive, or owned by another tenant.");
    }
    purchaseProduct = product[0];

    // Checkout owns a dedicated sellable product. FEFO/stock-count acceptance
    // deliberately consumes the legacy E2E_PRODUCT_ID fixture; the browser order
    // journey must not depend on that mutable inventory ledger.
    const checkoutItemCode = "P2-CHECKOUT-" + suffix.toUpperCase();
    await tx.unsafe(
      "insert into public.products(" +
      "id,organization_id,category_id,name,item_code,barcode,description,unit,base_price,cost_price,min_stock,status,min_order_quantity,order_quantity_multiple" +
      ") values($1::uuid,$2::uuid,NULL,'P2 Local E2E Checkout Product',$3,NULL," +
      "'Dedicated checkout and lost-ack browser acceptance product','carton',38500,0,0,'active',1,1) " +
      "on conflict(id) do nothing",
      [checkoutProductId, organizationId, checkoutItemCode],
    );
    const checkoutProduct = await tx.unsafe(
      "select id,organization_id,item_code,name,unit,status,min_order_quantity,order_quantity_multiple " +
      "from public.products where id=$1::uuid and organization_id=$2::uuid " +
      "and item_code=$3::text and status='active' and min_order_quantity=1 and order_quantity_multiple=1",
      [checkoutProductId, organizationId, checkoutItemCode],
    );
    if (checkoutProduct.length !== 1) {
      throw new Error("The dedicated local checkout product fixture is missing, inactive, or outside the verified tenant.");
    }
    await tx.unsafe(
      "insert into public.product_prices(product_id,tier,price,min_quantity,is_active) values " +
      "($1::uuid,'retail',38500,1,true),($1::uuid,'wholesale',37000,1,true),($1::uuid,'vip',35500,1,true) " +
      "on conflict(product_id,tier,min_quantity) do update set price=excluded.price,is_active=true",
      [checkoutProductId],
    );
    // The customer catalog reads the customer-assigned branch warehouse, not the
    // global publication warehouse. Its stock is created after branch assignment below.
    // Reservation uses its own product so FEFO/Onyx acceptance scripts that exercise
    // the shared catalogue product cannot alter branch-reservation stock before Chromium.
    const reservationItemCode = "P2-RES-" + suffix.toUpperCase();
    await tx.unsafe(
      "insert into public.products(" +
      "id,organization_id,category_id,name,item_code,barcode,description,unit,base_price,cost_price,min_stock,status" +
      ") values($1::uuid,$2::uuid,NULL,'P2 Local E2E Reservation Product',$3,NULL," +
      "'Isolated product for customer branch reservation acceptance','carton',38500,0,0,'active') " +
      "on conflict(id) do nothing",
      [reservationProductId, organizationId, reservationItemCode],
    );
    const reservationProduct = await tx.unsafe(
      "select id,organization_id,item_code,name,unit,status from public.products " +
      "where id=$1::uuid and organization_id=$2::uuid and item_code=$3::text and status='active'",
      [reservationProductId, organizationId, reservationItemCode],
    );
    if (reservationProduct.length !== 1) {
      throw new Error("The isolated customer reservation product fixture is missing, inactive or tenant-mismatched.");
    }
    await tx.unsafe(
      "insert into public.product_prices(product_id,tier,price,min_quantity,is_active) values " +
      "($1::uuid,'retail',38500,1,true),($1::uuid,'wholesale',37000,10,true),($1::uuid,'vip',35500,20,true) " +
      "on conflict(product_id,tier,min_quantity) do update set price=excluded.price,is_active=true",
      [reservationProductId],
    );

    await tx.unsafe(
      "insert into public.products(" +
      "id,organization_id,category_id,name,item_code,barcode,description,unit,base_price,cost_price,min_stock,status" +
      ") values($1::uuid,$2::uuid,NULL,'P2 Local E2E Foreign Product','P2-LOCAL-FOREIGN-001',NULL," +
      "'Disposable cross-tenant image authorization fixture','carton',38500,0,0,'active') " +
      "on conflict(id) do nothing",
      [foreignProductId, foreignOrganizationId],
    );
    const foreignProduct = await tx.unsafe(
      "select id,organization_id,item_code from public.products " +
      "where id=$1::uuid and organization_id=$2::uuid and item_code='P2-LOCAL-FOREIGN-001' and status='active'",
      [foreignProductId, foreignOrganizationId],
    );
    if (foreignProduct.length !== 1) {
      throw new Error("The isolated foreign-tenant image product fixture is missing or tenant-mismatched.");
    }

    await tx.unsafe(
      "insert into public.product_prices(product_id,tier,price,min_quantity,is_active) values " +
      "($1::uuid,'retail',38500,1,true),($1::uuid,'wholesale',37000,10,true),($1::uuid,'vip',35500,20,true) " +
      "on conflict(product_id,tier,min_quantity) do update set price=excluded.price,is_active=true",
      [productId],
    );

    // Source-linked SQL receipt acceptance uses this fixed supplier; the browser
    // purchase-order flow gets its own per-run supplier below.
    const receiptSupplierId = "a2000000-0000-0000-0000-000000000001";
    await tx.unsafe(
      "insert into public.suppliers(id,organization_id,supplier_code,name,status) " +
      "values($1::uuid,$2::uuid,'P2-LOCAL-RECEIPT','P2 Local E2E Receipt Supplier','active') " +
      "on conflict(id) do nothing",
      [receiptSupplierId, organizationId],
    );
    const receiptSuppliers = await tx.unsafe(
      "select id from public.suppliers where id=$1::uuid and organization_id=$2::uuid " +
      "and supplier_code='P2-LOCAL-RECEIPT' and status='active'",
      [receiptSupplierId, organizationId],
    );
    if (receiptSuppliers.length !== 1) {
      throw new Error("The isolated P2 receipt supplier fixture is missing, inactive, or owned by another tenant.");
    }
    await tx.unsafe(
      "insert into public.inventory_balances(product_id,warehouse_id,quantity_on_hand,quantity_reserved,reorder_point) values " +
      "($1::uuid,$2::uuid,100,0,0),($1::uuid,$3::uuid,100,0,0),($1::uuid,$4::uuid,100,0,0) " +
      "on conflict(product_id,warehouse_id) do update set quantity_on_hand=100,quantity_reserved=0,reorder_point=0",
      [productId, warehouses[0].id, unassignedWarehouseIds[0], unassignedWarehouseIds[1]],
    );

    // Local-only assigned branch/warehouse, active hold policy and FEFO-backed stock
    // prove the customer reservation UI against the real RPC without touching production.
    await tx.unsafe(
      "insert into public.branches(id,organization_id,name,code,is_active) " +
      "values($1::uuid,$2::uuid,$3,$4,true)",
      [reservationBranchId, organizationId, reservationBranchName, reservationBranchCode],
    );
    await tx.unsafe(
      "insert into public.warehouses(id,organization_id,branch_id,name,code,is_active) " +
      "values($1::uuid,$2::uuid,$3::uuid,$4,$5,true)",
      [reservationWarehouseId, organizationId, reservationBranchId, reservationBranchName + " Warehouse", reservationWarehouseCode],
    );
    // Resolve only after every warehouse fixture has been inserted. PostgreSQL
    // transaction_timestamp() is stable for the whole transaction, so warehouses
    // created later can still sort first by id in get_current_tenant_context().
    const customerCatalogContextRows = await tx.unsafe(
      "select id::text,organization_id::text from public.warehouses " +
      "where organization_id=$1::uuid and is_active=true order by created_at asc,id asc limit 1",
      [organizationId],
    );
    if (customerCatalogContextRows.length !== 1 ||
        customerCatalogContextRows[0].organization_id !== organizationId) {
      throw new Error("The authenticated customer catalogue context warehouse could not be resolved safely.");
    }
    customerCatalogContextWarehouseId = customerCatalogContextRows[0].id;

    await tx.unsafe(
      "insert into public.customer_item_reservation_policies(" +
      "organization_id,branch_id,is_enabled,hold_duration_minutes,policy_revision,updated_by_profile_id" +
      ") values($1::uuid,$2::uuid,true,30,1,$3::uuid)",
      [organizationId, reservationBranchId, managerProfileId],
    );
    await tx.unsafe(
      "insert into public.customer_item_reservation_branch_access(" +
      "organization_id,customer_id,branch_id,is_enabled,assigned_by_profile_id" +
      ") values($1::uuid,$2::uuid,$3::uuid,true,$4::uuid)",
      [organizationId, customerA.id, reservationBranchId, managerProfileId],
    );

    // Checkout catalogue stock belongs to the warehouse selected by the same
    // deterministic server context used by get_current_tenant_context().
    // Keep it separate from the 20-unit branch-reservation fixture below.
    await tx.unsafe(
      "insert into public.inventory_balances(product_id,warehouse_id,quantity_on_hand,quantity_reserved,reorder_point) " +
      "values($1::uuid,$2::uuid,100,0,0) " +
      "on conflict(product_id,warehouse_id) do update set quantity_on_hand=100,quantity_reserved=0,reorder_point=0",
      [checkoutProductId, customerCatalogContextWarehouseId],
    );
    const checkoutStock = await tx.unsafe(
      "select ib.quantity_on_hand::text,ib.quantity_reserved::text,ib.quantity_available::text," +
      "count(batch.id)::integer as batch_count," +
      "coalesce(sum(batch.quantity_on_hand-batch.quantity_reserved),0)::text as batch_available " +
      "from public.inventory_balances ib " +
      "left join public.inventory_batches batch on batch.organization_id=$3::uuid " +
      "and batch.product_id=ib.product_id and batch.warehouse_id=ib.warehouse_id " +
      "where ib.product_id=$1::uuid and ib.warehouse_id=$2::uuid " +
      "group by ib.id",
      [checkoutProductId, customerCatalogContextWarehouseId, organizationId],
    );
    if (checkoutStock.length !== 1 ||
        Number(checkoutStock[0].quantity_on_hand) !== 100 ||
        Number(checkoutStock[0].quantity_reserved) !== 0 ||
        Number(checkoutStock[0].quantity_available) !== 100 ||
        Number(checkoutStock[0].batch_count) < 1 ||
        Number(checkoutStock[0].batch_available) !== 100) {
      throw new Error("The dedicated checkout fixture must have 100/0/100 stock and a matching FEFO batch in the authenticated catalogue context warehouse.");
    }
    await tx.unsafe(
      "insert into public.inventory_balances(product_id,warehouse_id,quantity_on_hand,quantity_reserved,reorder_point) " +
      "values($1::uuid,$2::uuid,20,0,0)",
      [reservationProductId, reservationWarehouseId],
    );
    const reservationFixtureRows = await tx.unsafe(
      "select b.id::text as branch_id,w.id::text as warehouse_id,p.id::text as product_id," +
      "c.id::text as customer_id,bal.quantity_on_hand::text as quantity_on_hand," +
      "bal.quantity_reserved::text as quantity_reserved," +
      "count(l.id) filter (where l.organization_id=b.organization_id AND l.quantity_on_hand>l.quantity_reserved AND (l.expiry_date IS NULL OR l.expiry_date >= (statement_timestamp() AT TIME ZONE 'UTC')::date))::integer as eligible_batch_count," +
      "coalesce(sum(l.quantity_available) filter (where l.organization_id=b.organization_id AND l.quantity_on_hand>l.quantity_reserved AND (l.expiry_date IS NULL OR l.expiry_date >= (statement_timestamp() AT TIME ZONE 'UTC')::date)),0)::text as lot_quantity_available," +
      "coalesce(sum(l.quantity_on_hand),0)::text as lot_quantity_on_hand," +
      "coalesce(sum(l.quantity_reserved),0)::text as lot_quantity_reserved " +
      "from public.branches b " +
      "join public.warehouses w on w.branch_id=b.id and w.organization_id=b.organization_id " +
      "join public.products p on p.id=$3::uuid and p.organization_id=b.organization_id " +
      "join public.customers c on c.id=$4::uuid and c.organization_id=b.organization_id " +
      "join public.inventory_balances bal on bal.product_id=p.id and bal.warehouse_id=w.id " +
      "left join public.inventory_batches l on l.product_id=p.id and l.warehouse_id=w.id " +
      "where b.id=$1::uuid and b.organization_id=$2::uuid and b.is_active and w.is_active " +
      "and b.code=$5::text and w.code=$6::text " +
      "group by b.id,w.id,p.id,c.id,bal.id",
      [reservationBranchId, organizationId, reservationProductId, customerA.id, reservationBranchCode, reservationWarehouseCode],
    );
    const reservationPolicyRows = await tx.unsafe(
      "select is_enabled,hold_duration_minutes from public.customer_item_reservation_policies " +
      "where organization_id=$1::uuid and branch_id=$2::uuid",
      [organizationId, reservationBranchId],
    );
    const reservationAccessRows = await tx.unsafe(
      "select is_enabled from public.customer_item_reservation_branch_access " +
      "where organization_id=$1::uuid and customer_id=$2::uuid and branch_id=$3::uuid",
      [organizationId, customerA.id, reservationBranchId],
    );
    const reservationHistoryRows = await tx.unsafe(
      "select count(*)::integer as reservation_count,count(*) filter (where status='active')::integer as active_reservation_count " +
      "from public.customer_item_reservations where organization_id=$1::uuid and customer_id=$2::uuid and branch_id=$3::uuid and product_id=$4::uuid",
      [organizationId, customerA.id, reservationBranchId, reservationProductId],
    );
    const reservationAllocationRows = await tx.unsafe(
      "select count(*)::integer as allocation_count from public.customer_item_reservation_batches " +
      "where organization_id=$1::uuid and product_id=$2::uuid and warehouse_id=$3::uuid",
      [organizationId, reservationProductId, reservationWarehouseId],
    );
    if (reservationFixtureRows.length !== 1 ||
        Number(reservationFixtureRows[0].quantity_on_hand) !== 20 ||
        Number(reservationFixtureRows[0].quantity_reserved) !== 0 ||
        Number(reservationFixtureRows[0].eligible_batch_count) < 1 ||
        Number(reservationFixtureRows[0].lot_quantity_available) !== 20 ||
        Number(reservationFixtureRows[0].lot_quantity_on_hand) !== 20 ||
        Number(reservationFixtureRows[0].lot_quantity_reserved) !== 0 ||
        reservationPolicyRows.length !== 1 || reservationPolicyRows[0].is_enabled !== true ||
        Number(reservationPolicyRows[0].hold_duration_minutes) !== 30 ||
        reservationAccessRows.length !== 1 || reservationAccessRows[0].is_enabled !== true ||
        reservationHistoryRows.length !== 1 || Number(reservationHistoryRows[0].reservation_count) !== 0 ||
        Number(reservationHistoryRows[0].active_reservation_count) !== 0 ||
        reservationAllocationRows.length !== 1 || Number(reservationAllocationRows[0].allocation_count) !== 0) {
      throw new Error("The dedicated local customer reservation branch, policy, assignment or batch-backed stock fixture is invalid.");
    }

    // A tenant-scoped supplier fixture is required by the actual purchase-order RPC.
    // The order itself is deliberately created by the manager through the browser UI.
    purchaseSupplierCode = "P2PO" + suffix.toUpperCase();
    purchaseSupplierName = "P2 Local E2E Purchase Supplier " + suffix.toUpperCase();
    const purchaseSupplierRows = await tx.unsafe(
      "insert into public.suppliers(organization_id,supplier_code,name,status) " +
      "values($1::uuid,$2::text,$3::text,'active') " +
      "on conflict(organization_id,supplier_code) do update set name=excluded.name,status='active' returning id",
      [organizationId, purchaseSupplierCode, purchaseSupplierName],
    );
    if (purchaseSupplierRows.length !== 1) {
      throw new Error("The isolated purchase-order XLSX acceptance requires one active tenant-local supplier.");
    }
    purchaseSupplierId = purchaseSupplierRows[0].id;

    await tx.unsafe(
      "insert into public.admin_settings(organization_id,key,value,category) values " +
      "($1::uuid,'store_name',pg_catalog.to_jsonb('P2 Local E2E Store'::text),'storefront')," +
      "($1::uuid,'hero_title',pg_catalog.to_jsonb('P2 Local E2E'::text),'storefront') " +
      "on conflict(organization_id,key) do update set value=excluded.value,category=excluded.category",
      [organizationId],
    );

    const returnCustomerRows = await tx.unsafe(
      "select id from public.customers where organization_id=$1::uuid and profile_id=$2::uuid and status='approved' limit 1",
      [organizationId, profileAId],
    );
    if (returnCustomerRows.length !== 1) {
      throw new Error("The local return workflow needs the approved customer created by this isolated fixture.");
    }
    const returnCustomerId = returnCustomerRows[0].id;
    await tx.unsafe(
      "insert into public.orders(id,organization_id,customer_id,order_number,status,total_amount,total_items,notes,created_by) " +
      "values($1::uuid,$2::uuid,$3::uuid,$4,'delivered',200,2,'Isolated Playwright customer return workflow',$5::uuid)",
      [returnOrderId, organizationId, returnCustomerId, returnOrderNumber, profileAId],
    );
    const returnOrderItemRows = await tx.unsafe(
      "insert into public.order_items(order_id,product_id,item_code,product_name_snapshot,unit_snapshot,quantity,requested_quantity,approved_quantity,unit_price_snapshot,discount_snapshot,line_total) " +
      "values($1::uuid,$2::uuid,'P2-RET-001',$3,'piece',2,2,2,100,0,200) returning id",
      [returnOrderId, productId, returnItemName],
    );
    if (returnOrderItemRows.length !== 1) {
      throw new Error("The isolated customer return order line could not be created.");
    }
    // A separate delivered order with an unchanged current base unit supports
    // the customer order -> shopping-list Chromium replay/conflict/tenant proof.
    const shoppingListOrderRows = await tx.unsafe(
      "insert into public.orders(id,organization_id,customer_id,order_number,status,total_amount,total_items,notes,created_by) " +
      "values($1::uuid,$2::uuid,$3::uuid,$4,'delivered',77000,2,'Isolated P2 customer shopping-list replay acceptance',$5::uuid) returning id",
      [shoppingListOrderId, organizationId, returnCustomerId, shoppingListOrderNumber, profileAId],
    );
    const shoppingListOrderItemRows = await tx.unsafe(
      "insert into public.order_items(order_id,product_id,item_code,product_name_snapshot,unit_snapshot,quantity,requested_quantity,approved_quantity,unit_price_snapshot,discount_snapshot,line_total) " +
      "values($1::uuid,$2::uuid,'P2-SL-001','P2 Local E2E Shopping List Item','carton',2,2,2,38500,0,77000) returning id",
      [shoppingListOrderId, productId],
    );
    if (shoppingListOrderRows.length !== 1 || shoppingListOrderItemRows.length !== 1) {
      throw new Error("The isolated customer shopping-list source-order fixture is incomplete.");
    }

    // This returned, unreserved order isolates the customer amendment replay path.
    const amendmentOrderRows = await tx.unsafe(
      "insert into public.orders(id,organization_id,customer_id,order_number,status,total_amount,total_items,notes,created_by) " +
      "values($1::uuid,$2::uuid,$3::uuid,$4,'returned',200,1,'Isolated P2 customer amendment replay',$5::uuid) returning id",
      [amendmentOrderId, organizationId, returnCustomerId, amendmentOrderNumber, profileAId],
    );
    if (amendmentOrderRows.length !== 1) {
      throw new Error("The isolated customer amendment replay order could not be created.");
    }
    const amendmentOrderItemRows = await tx.unsafe(
      "insert into public.order_items(order_id,product_id,item_code,product_name_snapshot,unit_snapshot,quantity,requested_quantity,approved_quantity,unit_price_snapshot,discount_snapshot,line_total) " +
      "values($1::uuid,$2::uuid,'P2-AMD-001','P2 Local E2E Amendment Item','piece',2,2,2,100,0,200) returning id",
      [amendmentOrderId, productId],
    );
    if (amendmentOrderItemRows.length !== 1) {
      throw new Error("The isolated customer amendment replay order line could not be created.");
    }
    amendmentOrderItemId = amendmentOrderItemRows[0].id;

    const returnInvoiceRows = await tx.unsafe(
      "insert into public.customer_invoices(organization_id,customer_id,order_id,invoice_number,status,issued_at,currency,subtotal,tax_amount,total_amount) " +
      "values($1::uuid,$2::uuid,$3::uuid,$4,'issued',pg_catalog.now(),'YER',200,0,200) returning id",
      [organizationId, returnCustomerId, returnOrderId, returnInvoiceNumber],
    );
    if (returnInvoiceRows.length !== 1) {
      throw new Error("The isolated customer return source invoice could not be created.");
    }
    await tx.unsafe(
      "insert into public.customer_invoice_items(organization_id,invoice_id,order_item_id,product_id,item_code,description,unit,quantity,unit_price," +
      "discount_snapshot,promotion_discount_per_unit_snapshot,promotion_id_snapshot,promotion_title_snapshot,promotion_discount_type_snapshot,promotion_discount_value_snapshot,line_total) " +
      "select $1::uuid,$2::uuid,oi.id,oi.product_id,oi.item_code,oi.product_name_snapshot,oi.unit_snapshot,oi.quantity,oi.unit_price_snapshot," +
      "oi.discount_snapshot,oi.promotion_discount_per_unit_snapshot,oi.promotion_id_snapshot,oi.promotion_title_snapshot," +
      "oi.promotion_discount_type_snapshot,oi.promotion_discount_value_snapshot,oi.line_total from public.order_items oi where oi.id=$3::uuid",

      [organizationId, returnInvoiceRows[0].id, returnOrderItemRows[0].id],
    );

    // Local-only, source-linked invoices for a real same-customer/same-currency receipt test.
    const multiReceiptFixtures = [
      { orderId: multiReceiptOrderAId, invoiceId: multiReceiptInvoiceAId, orderNumber: "P2-MR-ORDER-A-" + multiReceiptSuffix, invoiceNumber: multiReceiptInvoiceANumber, itemCode: "P2-MR-A-001", itemName: "P2 Multi Invoice Allocation A", amount: 100 },
      { orderId: multiReceiptOrderBId, invoiceId: multiReceiptInvoiceBId, orderNumber: "P2-MR-ORDER-B-" + multiReceiptSuffix, invoiceNumber: multiReceiptInvoiceBNumber, itemCode: "P2-MR-B-001", itemName: "P2 Multi Invoice Allocation B", amount: 200 },
    ];
    for (const fixture of multiReceiptFixtures) {
      const orderRows = await tx.unsafe(
        "insert into public.orders(id,organization_id,customer_id,order_number,status,total_amount,total_items,notes,created_by) values($1::uuid,$2::uuid,$3::uuid,$4,'delivered',$5,1,'Isolated P2 multi-invoice receipt acceptance',$6::uuid) returning id",
        [fixture.orderId, organizationId, returnCustomerId, fixture.orderNumber, fixture.amount, profileAId],
      );
      const orderItemRows = await tx.unsafe(
        "insert into public.order_items(order_id,product_id,item_code,product_name_snapshot,unit_snapshot,quantity,requested_quantity,approved_quantity,unit_price_snapshot,discount_snapshot,line_total) values($1::uuid,$2::uuid,$3,$4,'piece',1,1,1,$5,0,$5) returning id",
        [fixture.orderId, productId, fixture.itemCode, fixture.itemName, fixture.amount],
      );
      const invoiceRows = await tx.unsafe(
        "insert into public.customer_invoices(id,organization_id,customer_id,order_id,invoice_number,status,issued_at,currency,subtotal,tax_amount,total_amount) values($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5,'issued',pg_catalog.now(),'YER',$6,0,$6) returning id",
        [fixture.invoiceId, organizationId, returnCustomerId, fixture.orderId, fixture.invoiceNumber, fixture.amount],
      );
      const invoiceItemRows = await tx.unsafe(
        "insert into public.customer_invoice_items(organization_id,invoice_id,order_item_id,product_id,item_code,description,unit,quantity,unit_price,discount_snapshot,promotion_discount_per_unit_snapshot,promotion_id_snapshot,promotion_title_snapshot,promotion_discount_type_snapshot,promotion_discount_value_snapshot,line_total) " +
        "select $1::uuid,$2::uuid,oi.id,oi.product_id,oi.item_code,oi.product_name_snapshot,oi.unit_snapshot,oi.quantity,oi.unit_price_snapshot,oi.discount_snapshot,oi.promotion_discount_per_unit_snapshot,oi.promotion_id_snapshot,oi.promotion_title_snapshot,oi.promotion_discount_type_snapshot,oi.promotion_discount_value_snapshot,oi.line_total from public.order_items oi where oi.order_id=$3::uuid returning invoice_id",
        [organizationId, fixture.invoiceId, fixture.orderId],
      );
      if (orderRows.length !== 1 || orderItemRows.length !== 1 || invoiceRows.length !== 1 || invoiceItemRows.length !== 1) {
        throw new Error("The isolated multi-invoice receipt seed is incomplete.");
      }
    }

    const receivableRows = await tx.unsafe(
      "insert into public.accounting_accounts(organization_id,code,name,account_type,is_active) " +
      "values($1::uuid,$2,'P2 local E2E return receivables','asset',true) returning id",
      [organizationId, "P2-E2E-AR-" + suffix.toUpperCase()],
    );
    const revenueRows = await tx.unsafe(
      "insert into public.accounting_accounts(organization_id,code,name,account_type,is_active) " +
      "values($1::uuid,$2,'P2 local E2E sales returns','revenue',true) returning id",
      [organizationId, "P2-E2E-RET-" + suffix.toUpperCase()],
    );
    if (receivableRows.length !== 1 || revenueRows.length !== 1) {
      throw new Error("The isolated customer return workflow requires active tenant-local test accounts.");
    }
    returnReceivableAccountId = receivableRows[0].id;
    returnRevenueAccountId = revenueRows[0].id;

    // A disposable warehouse relationship is needed for stock-count start/entry.
    // Keep the separate single-item balance-adjustment command explicitly denied.
    await tx.unsafe("select set_config('request.jwt.claim.sub',$1,true)", [adminUserId]);
    await tx.unsafe("select set_config('request.jwt.claims',$1,true)", [
      JSON.stringify({ ...adminJwtClaims, role: "authenticated" }),
    ]);
    await tx.unsafe("set local role authenticated");
    try {
      const decodeJson = (value) => typeof value === "string" ? JSON.parse(value) : value;
      const scopeRows = await tx.unsafe(
        "select public.set_authorization_profile_scope($1::uuid,'warehouse',$2::uuid,$3::text,NULL::timestamptz,true,0) as result",
        [managerProfileId, preferredWarehouseId, "P2 local stock-count warehouse assignment"],
      );
      const scopeResult = decodeJson(scopeRows[0]?.result);
      if (scopeResult?.changed !== true || scopeResult?.is_active !== true) {
        throw new Error("Local stock-count warehouse scope was not persisted and audited.");
      }
      const denialRows = await tx.unsafe(
        "select public.set_authorization_profile_denial($1::uuid,'inventory.balance.adjust',$2::text,NULL::timestamptz,true) as result",
        [managerProfileId, "P2 local fixture keeps standalone inventory adjustments denied"],
      );
      const denialResult = decodeJson(denialRows[0]?.result);
      if (denialResult?.changed !== true || denialResult?.is_active !== true) {
        throw new Error("Local manager balance-adjustment denial was not persisted and audited.");
      }
      const decisions = await tx.unsafe(
        "select public.evaluate_authorization_profile_decision_v2($1::uuid,'inventory.count.start',$2::uuid) as count_start," +
        "public.evaluate_authorization_profile_decision_v2($1::uuid,'inventory.count.enter',$2::uuid) as count_enter," +
        "public.evaluate_authorization_profile_decision_v2($1::uuid,'inventory.balance.adjust',$2::uuid) as balance_adjust",
        [managerProfileId, preferredWarehouseId],
      );
      const countStart = decodeJson(decisions[0]?.count_start);
      const countEnter = decodeJson(decisions[0]?.count_enter);
      const balanceAdjust = decodeJson(decisions[0]?.balance_adjust);
      if (countStart?.decision !== "PERMIT" || countEnter?.decision !== "PERMIT" ||
          balanceAdjust?.decision !== "DENY") {
        throw new Error(
          "Local manager authorization mismatch: count.start=" + String(countStart?.decision) +
          ", count.enter=" + String(countEnter?.decision) +
          ", balance.adjust=" + String(balanceAdjust?.decision) + ".",
        );
      }
    } finally {
      await tx.unsafe("reset role");
    }
  });

  // Verify against the exact authenticated RPCs used by the storefront, not only
  // against fixture SQL. This catches a default-warehouse mismatch before Chromium.
  const customerAccessToken = await signInLocalAccessToken(emailA, passwordA, userAId);
  const customerTenantContext = await callCustomerRpc(customerAccessToken, "get_current_tenant_context", {});
  if (
    customerTenantContext?.organization_id !== organizationId ||
    customerTenantContext?.warehouse_id !== customerCatalogContextWarehouseId
  ) {
    throw new Error("The actual authenticated customer tenant context does not match the post-fixture warehouse selection.");
  }
  const customerCatalog = await callCustomerRpc(customerAccessToken, "get_storefront_catalog_page", {
    p_search: "",
    p_category_id: null,
    p_page: 1,
    p_page_size: 100,
    p_available_only: false,
    p_brand_id: null,
    p_unit: null,
    p_price_displayable_only: false,
    p_product_id: null,
  });
  const checkoutCatalogItem = Array.isArray(customerCatalog?.items)
    ? customerCatalog.items.find((item) => item?.id === checkoutProductId)
    : null;
  if (
    !checkoutCatalogItem ||
    checkoutCatalogItem.inventory?.product_id !== checkoutProductId ||
    Number(checkoutCatalogItem.inventory?.quantity_available) !== 100
  ) {
    throw new Error("The actual authenticated storefront catalog RPC does not expose the dedicated checkout fixture with its verified 100 available units.");
  }

  const configuredTenant = await db.unsafe(
    "select public.public_storefront_organization_id() as organization_id, " +
    "public.public_storefront_warehouse_id() as warehouse_id",
  );
  if (
    configuredTenant[0]?.organization_id !== organizationId ||
    configuredTenant[0]?.warehouse_id !== preferredWarehouseId
  ) {
    throw new Error("Local Storefront tenant/warehouse resolver does not match the canonical isolated P2 fixtures; refusing cross-tenant test setup.");
  }

  await appendFile(githubEnv, [
    "E2E_EMAIL=" + emailA,
    "E2E_PASSWORD=" + passwordA,
    "E2E_EMAIL_B=" + emailB,
    "E2E_PASSWORD_B=" + passwordB,
    "E2E_PROFILE_SESSION_ISOLATION=1",
    "E2E_CUSTOMER_ASSET_ID_A=" + customerAssetId,
    "E2E_CUSTOMER_ASSET_ID_B=" + foreignCustomerAssetId,
    "E2E_CUSTOMER_ASSET_NAME_A=" + customerAssetName,
    "E2E_CUSTOMER_ASSET_SERIAL_A=" + customerAssetSerial,
    "E2E_CUSTOMER_ASSET_WARRANTY_REF_A=P2-WR-" + suffix,
    "E2E_PHONE=771234567",
    "E2E_CUSTOMER_NAME=P2 Local E2E Customer A",
    "E2E_MANAGER_EMAIL=" + managerEmail,
    "E2E_MANAGER_PASSWORD=" + managerPassword,
    "E2E_STAFF_EMAIL=" + staffEmail,
    "E2E_STAFF_PASSWORD=" + staffPassword,
    "E2E_PRODUCT_ID=" + productId,
    "E2E_CHECKOUT_PRODUCT_ID=" + checkoutProductId,
    "E2E_CATALOG_CONTEXT_WAREHOUSE_ID=" + customerCatalogContextWarehouseId,
    "E2E_RESERVATION_PRODUCT_ID=" + reservationProductId,
  "E2E_RESERVATION_BRANCH_ID=" + reservationBranchId,
    "E2E_RESERVATION_BRANCH_NAME=" + reservationBranchName,
    "E2E_RESERVATION_WAREHOUSE_ID=" + reservationWarehouseId,
    "E2E_FOREIGN_PRODUCT_ID=" + foreignProductId,
    "E2E_DEVICE_ADMIN_EMAIL=" + adminEmail,
    "E2E_DEVICE_ADMIN_PASSWORD=" + adminPassword,
    "E2E_DEVICE_TARGET_EMAIL=" + managerEmail,
    "E2E_DEVICE_TARGET_PASSWORD=" + managerPassword,
    "E2E_ACCOUNTANT_EMAIL=" + accountantEmail,
    "E2E_ACCOUNTANT_PASSWORD=" + accountantPassword,
    "E2E_CUSTOMER_MANAGER_EMAIL=" + customerManagerEmail,
    "E2E_CUSTOMER_MANAGER_PASSWORD=" + customerManagerPassword,
    "E2E_CUSTOMER_MANAGER_PROFILE_ID=" + customerManagerProfileId,
    "E2E_CUSTOMER_MANAGER_TARGET_NAME=" + customerManagerTargetName,
    "E2E_CUSTOMER_MANAGER_TARGET_EMAIL=" + customerManagerTargetEmail,
    "E2E_CUSTOMER_MANAGER_ORGANIZATION_ID=" + organizationId,
    "E2E_COMPANY_MEMBER_EMAIL=" + companyMemberEmail,
    "E2E_COMPANY_MEMBER_PASSWORD=" + companyMemberPassword,
    "E2E_EXPIRED_COMPANY_INVITE_TOKEN=" + expiredInvitationToken,
    "E2E_EXPIRED_COMPANY_INVITATION_ID=" + expiredInvitationId,
    "E2E_RETURN_ORDER_ID=" + returnOrderId,
    "E2E_RETURN_ORDER_NUMBER=" + returnOrderNumber,
    "E2E_SHOPPING_LIST_ORDER_ID=" + shoppingListOrderId,
    "E2E_SHOPPING_LIST_ORDER_NUMBER=" + shoppingListOrderNumber,
    "E2E_AMENDMENT_ORDER_ID=" + amendmentOrderId,
    "E2E_AMENDMENT_ITEM_ID=" + amendmentOrderItemId,
    "E2E_MULTI_RECEIPT_INVOICE_A_NUMBER=" + multiReceiptInvoiceANumber,
    "E2E_MULTI_RECEIPT_INVOICE_B_NUMBER=" + multiReceiptInvoiceBNumber,
    "E2E_MULTI_RECEIPT_CUSTOMER_NAME=P2 Local E2E Customer A",
    "E2E_RETURN_ITEM_NAME=" + returnItemName,
    "E2E_RETURN_RECEIVABLE_ACCOUNT_ID=" + returnReceivableAccountId,
    "E2E_RETURN_REVENUE_ACCOUNT_ID=" + returnRevenueAccountId,
    "E2E_PURCHASE_SUPPLIER_ID=" + purchaseSupplierId,
    "E2E_PURCHASE_SUPPLIER_NAME=" + purchaseSupplierName,
    "E2E_PURCHASE_SUPPLIER_CODE=" + purchaseSupplierCode,
    "E2E_PURCHASE_WAREHOUSE_ID=" + purchaseWarehouse.id,
    "E2E_PURCHASE_WAREHOUSE_NAME=" + purchaseWarehouse.name,
    "E2E_PURCHASE_PRODUCT_ID=" + purchaseProduct.id,
    "E2E_PURCHASE_PRODUCT_NAME=" + purchaseProduct.name,
    "E2E_PURCHASE_ITEM_CODE=" + purchaseProduct.item_code,
    "E2E_PURCHASE_ORGANIZATION_ID=" + organizationId,
    "E2E_PURCHASE_MANAGER_PROFILE_ID=" + managerProfileId,
    "E2E_SUPABASE_URL=" + apiUrl,
    "E2E_SUPABASE_PUBLISHABLE_KEY=" + publishableKey,
    "E2E_ALLOW_TEST_WRITES=YES_I_CONFIRM_NON_PRODUCTION",
    "",
  ].join("\n"));

  process.stdout.write(
    "P2_LOCAL_E2E_FIXTURES_READY organizationA=" + organizationId +
    " organizationB=" + foreignOrganizationId +
    " confirmedUsers=7 adminAndManagerSeeded=true accountantSeeded=true customerManagerSeeded=true inviteTargetSeeded=true expiredCompanyInvitationSeeded=true customerReturnOrder=" + returnOrderNumber +
    " multiInvoiceReceiptInvoices=2 customerServiceAssets=2 localOnly=true catalogProduct=" + productId + " stock=100 localOnly=true\n",
  );
}

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(name + " is required for local P2 browser acceptance.");
  // Supabase CLI env output uses shell quotes; tolerate only one outer pair defensively.
  return value.replace(/^"(.*)"$/s, "$1");
}

main()
  .catch((error) => {
    process.stderr.write("P2_LOCAL_E2E_FIXTURE_FAILED: " + String(error?.message ?? error) + "\n");
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.end({ timeout: 5 }).catch(() => {});
  });
