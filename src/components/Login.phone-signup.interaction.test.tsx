// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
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

afterEach(() => cleanup());

describe("interactive customer phone registration", () => {
  it("sets and restores the turquoise browser theme on the public login screen", () => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((element) => element.remove());
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#14532d";
    document.head.appendChild(meta);

    const view = render(createElement(Login, { initialMode: "login" }));
    expect(meta.content).toBe("#0e8fa3");

    view.unmount();
    expect(meta.content).toBe("#14532d");
    meta.remove();
  });

  it("keeps the phone identifier when an existing phone signup returns to login", async () => {
    vi.clearAllMocks();
    authMocks.signUp.mockResolvedValue({ needsConfirmation: false, confirmationType: "none", existingAccount: true });

    render(createElement(Login, { initialMode: "register" }));
    fireEvent.change(screen.getByLabelText("الاسم الكامل"), { target: { value: "تاجر الأغبري" } });
    fireEvent.change(screen.getByLabelText(/رقم الهاتف/), { target: { value: "٧١٢٣٤٥٦٧٨" } });
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "secure-pass-123" } });
    fireEvent.click(screen.getByRole("button", { name: "إنشاء الحساب" }));

    await screen.findByText(/لم يكتمل إنشاء الحساب بهذه المحاولة/);
    expect(screen.getByLabelText(/رقم الهاتف/)).toHaveAttribute("type", "tel");
    expect((screen.getByLabelText(/رقم الهاتف/) as HTMLInputElement).value).toBe("٧١٢٣٤٥٦٧٨");
    expect(screen.getByLabelText("كلمة المرور")).toBeInTheDocument();
  });

  it("detects email identifiers while keeping phone as the initial login mode", async () => {
    vi.clearAllMocks();
    authMocks.signIn.mockResolvedValue(undefined);

    render(createElement(Login, { initialMode: "login" }));
    const identifier = screen.getByLabelText("رقم الهاتف أو البريد الإلكتروني");
    expect(identifier).toHaveAttribute("type", "tel");

    fireEvent.change(identifier, { target: { value: "customer@example.com" } });
    expect(identifier).toHaveAttribute("type", "email");
    expect(screen.getByText("البريد الإلكتروني")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "تسجيل الدخول برقم الهاتف" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "secure-pass-123" } });
    fireEvent.click(screen.getByRole("button", { name: "دخول" }));

    await waitFor(() => {
      expect(authMocks.signIn).toHaveBeenCalledWith("customer@example.com", "secure-pass-123");
    });
  });

  it("accepts Arabic phone digits and converts localized SMS digits before verification", async () => {
    vi.clearAllMocks();
    authMocks.signUp.mockResolvedValue({ needsConfirmation: true, confirmationType: "phone", existingAccount: false });
    authMocks.verifyPhoneSignup.mockResolvedValue(undefined);

    render(createElement(Login, { initialMode: "register" }));
    fireEvent.change(screen.getByLabelText("الاسم الكامل"), { target: { value: "تاجر الأغبري" } });
    fireEvent.change(screen.getByLabelText(/رقم الهاتف/), { target: { value: "٠٧١٢٣٤٥٦٧٨" } });
    fireEvent.change(screen.getByLabelText("كلمة المرور"), { target: { value: "secure-pass-123" } });
    fireEvent.click(screen.getByRole("button", { name: "إنشاء الحساب" }));

    const verificationInput = await screen.findByLabelText("رمز التحقق المرسل إلى الهاتف");
    fireEvent.change(verificationInput, { target: { value: "١٢٣٤٥٦" } });
    expect((verificationInput as HTMLInputElement).value).toBe("123456");
    fireEvent.click(screen.getByRole("button", { name: "تأكيد رقم الهاتف" }));

    await waitFor(() => {
      expect(authMocks.verifyPhoneSignup).toHaveBeenCalledWith("+967712345678", "123456");
    });
  });
});
