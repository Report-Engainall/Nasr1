import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Login } from "./Login";

const authMocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  verifyPhoneSignup: vi.fn(),
  resendPhoneSignupCode: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock("@/lib/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth")>();
  return { ...actual, useAuth: () => ({ ...authMocks, loading: false }) };
});

describe("customer phone registration UI integration", () => {
  it("renders public self-service registration with phone as the default and optional business name", () => {
    const markup = renderToStaticMarkup(createElement(Login, { initialMode: "register" }));

    expect(markup).toContain("إنشاء حساب تجاري");
    expect(markup).toContain("الاسم الكامل");
    expect(markup).toContain("رقم الهاتف");
    expect(markup).toContain("التسجيل بالبريد الإلكتروني");
    expect(markup).toContain("اسم المحل (اختياري)");
    expect(markup).toContain("إنشاء الحساب");
  });

  it("adds customer-only PWA shortcuts for catalogue, orders and cart", () => {
    const manifest = JSON.parse(
      readFileSync(new URL("../../public/manifest.webmanifest", import.meta.url), "utf8"),
    ) as { shortcuts?: Array<{ url: string }> };

    expect(manifest.shortcuts?.map((item) => item.url)).toEqual(["/catalog", "/orders", "/cart"]);
    expect(manifest.shortcuts?.some((item) => item.url === "/admin")).toBe(false);
  });

  it("scopes the verified teal design tokens to customer-facing surfaces only", () => {
    const css = readFileSync(new URL("./CustomerRouteShell.css", import.meta.url), "utf8");

    expect(css).toContain(".customer-route-shell,");
    expect(css).toContain(".storefront,");
    expect(css).toContain(".login-screen");
    expect(css).toContain("--primary: oklch(0.598 0.102 212.3)");
    expect(css).toContain(".storefront .sf-product-card");
    expect(css).toContain(".login-auth-card");
  });

  it("renders the customer sign-in as a centered portal card", () => {
    const markup = renderToStaticMarkup(createElement(Login, { initialMode: "login" }));

    expect(markup).toContain('class="login-auth-card"');
    expect(markup).toContain("إنجاز");
    expect(markup).toContain("بوابة الأغبري لتجارة المواد الغذائية");
    expect(markup).not.toContain('class="login-left"');
  });

  it("uses phone as the default customer login while preserving the email alternative", () => {
    const markup = renderToStaticMarkup(createElement(Login, { initialMode: "login" }));

    expect(markup).toContain("رقم الهاتف");
    expect(markup).toContain('type="tel"');
    expect(markup).toContain("تسجيل الدخول بالبريد الإلكتروني");
    expect(markup).toContain("كلمة المرور");
    expect(markup).toContain("نسيت كلمة المرور؟");
    expect(markup).toContain("أدخل رقم هاتفك وكلمة المرور");
  });

  it("wires phone mode to a telephone field, phone Auth signup, SMS verification and resend", () => {
    const source = readFileSync(new URL("./Login.tsx", import.meta.url), "utf8");

    expect(source).toContain('const isPhone = supportsPhone && phoneLogin && !value.includes("@");');
    expect(source).toContain('type={isPhone ? "tel" : "email"}');
    expect(source).toContain('placeholder={isPhone ? "+967 7xxxxxxxx أو 7xxxxxxxx" : "name@example.com"}');
    expect(source).toContain("usesPhoneIdentifier ? 'phone' : 'email'");
    expect(source).toContain("useState(initialMode !== 'forgot')");
    expect(source).toContain("businessName");
    expect(source).toContain("await signUp(email, password, name, usesPhoneIdentifier ? 'phone' : 'email', businessName)");
    expect(source).toContain("verifyPhoneSignup(pendingPhone, verificationCode)");
    expect(source).toContain("resendPhoneSignupCode(pendingPhone)");
    expect(source).toContain("رمز التحقق المرسل إلى الهاتف");
  });

  it("keeps email signup, login and password recovery controls in the same component", () => {
    const source = readFileSync(new URL("./Login.tsx", import.meta.url), "utf8");

    expect(source).toContain("تسجيل الدخول بالبريد الإلكتروني");
    expect(source).toContain("التسجيل بالبريد الإلكتروني");
    expect(source).toContain("نسيت كلمة المرور؟");
    expect(source).toContain("await signIn(email, password)");
  });
  it("routes an obfuscated existing-email signup response to login and recovery without claiming activation was sent", () => {
    const source = readFileSync(new URL("./Login.tsx", import.meta.url), "utf8");

    expect(source).toContain("if (existingAccount)");
    expect(source).toContain("setMode('login')");
    expect(source).toContain("انتقل إلى تسجيل الدخول");
    expect(source).toContain("نسيت كلمة المرور؟");
    const existingAccountBranch = source.indexOf("if (existingAccount)");
    const newSignupConfirmation = source.indexOf("setInfo('تم إنشاء الحساب. افتح بريدك واضغط رابط التفعيل ثم سجّل الدخول.')");
    expect(existingAccountBranch).toBeGreaterThanOrEqual(0);
    expect(newSignupConfirmation).toBeGreaterThan(existingAccountBranch);
  });

});
