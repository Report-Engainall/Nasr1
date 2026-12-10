import { writeFile } from "node:fs/promises";
import postgres from "postgres";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import {
  ADMIN_THEME_PRESETS,
  DEFAULT_ADMIN_THEME_PALETTE,
  resolveAdminThemePalette,
  type AdminThemePalette,
} from "../src/lib/admin-theme";

test.describe.configure({ retries: 0 });

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(name + " is required for local organization-theme acceptance.");
  return value;
}

function assertLoopback(url: URL, label: string, expectedPort?: string): void {
  const port = Number(url.port);
  if (
    !["localhost", "127.0.0.1", "::1"].includes(url.hostname) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    (expectedPort !== undefined && url.port !== expectedPort)
  ) {
    throw new Error(
      label +
        " must point to a disposable loopback service" +
        (expectedPort === undefined ? " on a valid local port." : " on port " + expectedPort + "."),
    );
  }
}

type Actor = {
  organizationId: string;
  profileId: string;
  roles: string[];
};

type ThemeSource = {
  exists: boolean;
  category: string | null;
  value: unknown;
  palette: AdminThemePalette;
};

async function findActor(
  db: ReturnType<typeof postgres>,
  email: string,
  expectedRole: string,
): Promise<Actor> {
  const rows = await db.unsafe(
    "select p.id as profile_id,p.organization_id," +
      "coalesce(array_agg(r.role::text) filter (where r.role is not null),array[]::text[]) as roles " +
      "from public.profiles p left join public.user_roles r on r.profile_id=p.id " +
      "where lower(p.email)=lower($1) and p.is_active=true " +
      "group by p.id,p.organization_id order by p.id",
    [email],
  );
  expect(rows, "The seeded " + expectedRole + " profile must exist in the disposable tenant.").toHaveLength(1);
  const actor = rows[0] as unknown as { profile_id: string; organization_id: string; roles: string[] };
  expect(actor.roles).toContain(expectedRole);
  return { profileId: actor.profile_id, organizationId: actor.organization_id, roles: actor.roles };
}

async function readThemeSource(
  db: ReturnType<typeof postgres>,
  organizationId: string,
): Promise<ThemeSource> {
  const rows = await db.unsafe(
    "select value,category from public.admin_settings " +
      "where organization_id=$1::uuid and key='theme_palette' limit 1",
    [organizationId],
  );
  const row = rows[0] as { value?: unknown; category?: string | null } | undefined;
  const legacyRows = await db.unsafe(
    "select key,value from public.admin_settings " +
      "where organization_id=$1::uuid and key=any($2::text[])",
    [organizationId, ["theme_primary", "theme_accent"]],
  );
  const legacy = new Map<string, unknown>();
  for (const item of legacyRows as unknown as Array<{ key: string; value: unknown }>) legacy.set(item.key, item.value);
  return {
    exists: Boolean(row),
    category: row?.category ?? null,
    value: row?.value ?? null,
    palette: resolveAdminThemePalette(
      row?.value,
      legacy.get("theme_primary"),
      legacy.get("theme_accent"),
    ),
  };
}

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "تسجيل الدخول" })).toBeVisible();
  await page.getByLabel("البريد الإلكتروني").fill(email);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page).toHaveURL((url) => new URL(url).pathname === "/", { timeout: 20_000 });
  await expect.poll(() => page.evaluate(() => Object.entries(window.localStorage).some(([key, value]) => {
    if (!key.endsWith("-auth-token")) return false;
    try {
      const token = (JSON.parse(value) as { access_token?: unknown }).access_token;
      return typeof token === "string" && token.length > 20;
    } catch {
      return false;
    }
  }))).toBe(true);
}

async function openAppearance(page: Page): Promise<void> {
  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: "الإعدادات العامة", exact: true })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "المظهر", exact: true }).click();
  await expect(page.getByRole("region", { name: "إعداد مظهر المؤسسة", exact: true })).toBeVisible();
}

async function readCssPalette(page: Page): Promise<{ primary: string; accent: string }> {
  return page.evaluate(() => ({
    primary: document.documentElement.style.getPropertyValue("--primary").trim(),
    accent: document.documentElement.style.getPropertyValue("--accent").trim(),
  }));
}

async function savePreset(page: Page, preset: AdminThemePalette & { label: string }): Promise<void> {
  const choice = page.getByRole("button", { name: new RegExp(preset.label) });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "حفظ وتطبيق المظهر", exact: true }).click();
}

async function setColorInput(page: Page, index: 0 | 1, value: string): Promise<void> {
  const input = page.locator('input[type="color"]').nth(index);
  await expect(input).toBeVisible();
  await input.evaluate((element, nextValue) => {
    const colorInput = element as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (!setter) throw new Error("Native color input value setter is unavailable.");
    setter.call(colorInput, nextValue);
    colorInput.dispatchEvent(new Event("input", { bubbles: true }));
    colorInput.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
  await expect(input).toHaveValue(value);
}

async function waitForSavedPalette(
  db: ReturnType<typeof postgres>,
  page: Page,
  organizationId: string,
  expected: AdminThemePalette,
): Promise<void> {
  await expect.poll(async () => (await readThemeSource(db, organizationId)).palette, {
    timeout: 25_000,
    intervals: [100, 250, 500, 1_000],
  }).toEqual(expected);
  const stored = await readThemeSource(db, organizationId);
  expect(stored.exists).toBe(true);
  expect(stored.category).toBe("appearance");
  await expect.poll(() => readCssPalette(page), {
    timeout: 25_000,
    intervals: [100, 250, 500, 1_000],
  }).toEqual({ primary: expected.primary, accent: expected.accent });
}

function nextPreset(current: AdminThemePalette): (typeof ADMIN_THEME_PRESETS)[number] {
  const next = ADMIN_THEME_PRESETS.find(
    (preset) => preset.primary !== current.primary || preset.accent !== current.accent,
  );
  if (!next) throw new Error("At least two distinct organization theme presets are required.");
  return next;
}

test("admin and manager save/reload organization appearance while staff remains read-only", async ({ browser }) => {
  test.setTimeout(360_000);

  const sourceSha = requiredEnv("E2E_SOURCE_SHA");
  if (!/^[0-9a-f]{40}$/.test(sourceSha)) throw new Error("E2E_SOURCE_SHA must be an exact commit SHA.");
  const apiUrl = new URL(requiredEnv("SUPABASE_URL"));
  const databaseUrl = new URL(requiredEnv("TEST_DATABASE_URL"));
  assertLoopback(apiUrl, "Supabase API", "54321");
  // Supabase CLI may allocate a free PostgreSQL host port when its default is busy.
  // The DATABASE_URL is exported by `supabase status`; bind security to loopback and verify PG17 below.
  assertLoopback(databaseUrl, "PostgreSQL connection");

  const db = postgres(databaseUrl.toString(), { max: 1, prepare: false, idle_timeout: 5 });
  const contexts: BrowserContext[] = [];
  const browserErrors: string[] = [];
  let proof: Record<string, unknown> | null = null;

  try {
    const adminEmail = requiredEnv("E2E_DEVICE_ADMIN_EMAIL");
    const adminPassword = requiredEnv("E2E_DEVICE_ADMIN_PASSWORD");
    const managerEmail = requiredEnv("E2E_MANAGER_EMAIL");
    const managerPassword = requiredEnv("E2E_MANAGER_PASSWORD");
    const staffEmail = requiredEnv("E2E_STAFF_EMAIL");
    const staffPassword = requiredEnv("E2E_STAFF_PASSWORD");

    const versionRows = await db.unsafe("select current_setting('server_version_num') as server_version_num");
    const serverVersionNum = Number(
      (versionRows[0] as unknown as { server_version_num: string }).server_version_num,
    );
    expect(serverVersionNum, "The local PostgreSQL endpoint exported by Supabase must be PostgreSQL 17.").toBeGreaterThanOrEqual(170000);
    expect(serverVersionNum).toBeLessThan(180000);

    const [adminActor, managerActor, staffActor] = await Promise.all([
      findActor(db, adminEmail, "admin"),
      findActor(db, managerEmail, "manager"),
      findActor(db, staffEmail, "staff"),
    ]);
    expect(new Set([
      adminActor.organizationId,
      managerActor.organizationId,
      staffActor.organizationId,
    ]).size).toBe(1);
    const organizationId = adminActor.organizationId;
    const original = (await readThemeSource(db, organizationId)).palette;
    const adminPreset = nextPreset(original);
    const managerPreset = nextPreset(adminPreset);
    const managerPalette: AdminThemePalette = {
      id: managerPreset.id,
      primary: managerPreset.primary,
      accent: managerPreset.accent,
    };

    const adminContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    contexts.push(adminContext);
    const admin = await adminContext.newPage();
    admin.on("pageerror", (error) => browserErrors.push("admin: " + error.message));
    await signIn(admin, adminEmail, adminPassword);
    await openAppearance(admin);
    await expect.poll(() => readCssPalette(admin)).toEqual({
      primary: original.primary,
      accent: original.accent,
    });

    const beforePreview = await readThemeSource(db, organizationId);
    const adminChoice = admin.getByRole("button", { name: new RegExp(adminPreset.label) });
    await adminChoice.click();
    await expect(adminChoice).toHaveAttribute("aria-pressed", "true");
    expect((await readThemeSource(db, organizationId)).value).toEqual(beforePreview.value);
    await expect.poll(() => readCssPalette(admin)).toEqual({
      primary: original.primary,
      accent: original.accent,
    });
    const preview = admin.locator('[aria-label="معاينة المظهر قبل الحفظ"]');
    await expect(preview).toContainText("معاينة هوية المؤسسة");
    await admin.getByRole("button", { name: "حفظ وتطبيق المظهر", exact: true }).click();
    await waitForSavedPalette(db, admin, organizationId, {
      id: adminPreset.id,
      primary: adminPreset.primary,
      accent: adminPreset.accent,
    });

    await admin.reload();
    await expect(admin.getByRole("heading", { name: "الإعدادات العامة", exact: true })).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => readCssPalette(admin)).toEqual({
      primary: adminPreset.primary,
      accent: adminPreset.accent,
    });
    expect((await readThemeSource(db, organizationId)).palette).toEqual({
      id: adminPreset.id,
      primary: adminPreset.primary,
      accent: adminPreset.accent,
    });

    const managerContext = await browser.newContext({ viewport: { width: 360, height: 820 } });
    contexts.push(managerContext);
    const manager = await managerContext.newPage();
    manager.on("pageerror", (error) => browserErrors.push("manager: " + error.message));
    await signIn(manager, managerEmail, managerPassword);
    await openAppearance(manager);
    await expect.poll(() => readCssPalette(manager)).toEqual({
      primary: adminPreset.primary,
      accent: adminPreset.accent,
    });
    await savePreset(manager, managerPreset);
    await waitForSavedPalette(db, manager, organizationId, managerPalette);
    await manager.reload();
    await expect(manager.getByRole("heading", { name: "الإعدادات العامة", exact: true })).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => readCssPalette(manager)).toEqual({
      primary: managerPreset.primary,
      accent: managerPreset.accent,
    });
    const managerViewport = await manager.evaluate(() => ({
      width: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(managerViewport.scrollWidth).toBeLessThanOrEqual(managerViewport.width);

    const staffContext = await browser.newContext({ viewport: { width: 360, height: 820 } });
    contexts.push(staffContext);
    const staff = await staffContext.newPage();
    staff.on("pageerror", (error) => browserErrors.push("staff: " + error.message));
    const staffMutationRequests: string[] = [];
    staff.on("request", (request) => {
      const method = request.method().toUpperCase();
      if (!["POST", "PATCH", "PUT", "DELETE"].includes(method)) return;
      try {
        if (new URL(request.url()).pathname.endsWith("/rest/v1/admin_settings")) {
          staffMutationRequests.push(method + " " + new URL(request.url()).pathname);
        }
      } catch {
        // Ignore non-URL browser requests; the Supabase REST URL is checked above.
      }
    });
    await signIn(staff, staffEmail, staffPassword);
    await openAppearance(staff);
    await expect(staff.getByRole("status")).toContainText("المظهر للقراءة فقط");
    await expect(staff.getByRole("button", { name: "حفظ وتطبيق المظهر", exact: true })).toBeDisabled();
    await expect(staff.getByRole("button", { name: "استعادة الافتراضي", exact: true })).toBeDisabled();
    await expect(staff.locator('input[type="color"]')).toHaveCount(2);
    await expect(staff.locator('input[type="color"]').nth(0)).toBeDisabled();
    await expect(staff.locator('input[type="color"]').nth(1)).toBeDisabled();
    for (const preset of ADMIN_THEME_PRESETS) {
      await expect(staff.getByRole("button", { name: new RegExp(preset.label) })).toBeDisabled();
    }
    expect(staffMutationRequests).toEqual([]);
    expect((await readThemeSource(db, organizationId)).palette).toEqual(managerPalette);

    // The explicit "restore defaults" action uses the same tenant-scoped writer.
    const defaultsContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    contexts.push(defaultsContext);
    const defaultsAdmin = await defaultsContext.newPage();
    defaultsAdmin.on("pageerror", (error) => browserErrors.push("admin-restore: " + error.message));
    await signIn(defaultsAdmin, adminEmail, adminPassword);
    await openAppearance(defaultsAdmin);
    await defaultsAdmin.getByRole("button", { name: "استعادة الافتراضي", exact: true }).click();
    await waitForSavedPalette(db, defaultsAdmin, organizationId, DEFAULT_ADMIN_THEME_PALETTE);

    // Restore the exact effective palette that existed before this disposable test.
    await setColorInput(defaultsAdmin, 0, original.primary);
    await setColorInput(defaultsAdmin, 1, original.accent);
    await defaultsAdmin.getByRole("button", { name: "حفظ وتطبيق المظهر", exact: true }).click();
    await waitForSavedPalette(db, defaultsAdmin, organizationId, original);
    await defaultsAdmin.reload();
    await expect(defaultsAdmin.getByRole("heading", { name: "الإعدادات العامة", exact: true })).toBeVisible({ timeout: 30_000 });
    await expect.poll(() => readCssPalette(defaultsAdmin)).toEqual({
      primary: original.primary,
      accent: original.accent,
    });

    expect(browserErrors).toEqual([]);
    proof = {
      result: "PASS",
      browserResult: "BROWSER_PROVEN",
      sourceSha,
      environment: "disposable-local-supabase-postgresql-17-only",
      route: "/admin/settings",
      organizationThemeSource: "public.admin_settings.theme_palette",
      actors: {
        admin: { canPreview: true, canSave: true, persisted: true, survivedReload: true },
        manager: { canSave: true, persisted: true, survivedReload: true, mobileViewportWidth: 360 },
        staff: { canRead: true, allMutationControlsDisabled: true, settingsMutationRequests: 0 },
      },
      previewDoesNotPersistBeforeSave: true,
      saveAppliesThemeEvent: true,
      resetDefaultsUsesTenantWriter: true,
      originalEffectivePaletteRestored: true,
      databaseReadWasReadOnly: true,
      databaseHostWasLoopbackOnly: true,
      postgresMajorVersion: 17,
      sameTenantRoleFixturesVerified: true,
      noPermissionOrRoleChanges: true,
      noProductionWrites: true,
      browserRuntimeErrors: browserErrors,
    };
    await writeFile(requiredEnv("E2E_ORGANIZATION_THEME_PROOF_PATH"), JSON.stringify(proof, null, 2) + "\n", "utf8");
    await test.info().attach("admin-organization-theme-browser-proof.json", {
      body: JSON.stringify(proof, null, 2),
      contentType: "application/json",
    });
  } finally {
    await Promise.all(contexts.map((context) => context.close().catch(() => undefined)));
    await db.end({ timeout: 5 }).catch(() => undefined);
  }
});
