// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: null as null | { id: string; profileId: string; isStaff: boolean; roles: string[] },
  ready: true,
  sessionRevision: 1,
  fetchWallet: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: mocks.user, ready: mocks.ready, sessionRevision: mocks.sessionRevision }),
}));
vi.mock("@/components/Login", () => ({ Login: () => <div>تسجيل الدخول</div> }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: React.ReactNode; [key: string]: unknown }) =>
    <a href={to} {...props}>{children}</a>,
}));
vi.mock("@/lib/customer-loyalty-wallet", () => ({
  fetchMyCustomerLoyaltyWallet: mocks.fetchWallet,
}));

import { CustomerLoyaltyWalletPage, formatCustomerLoyaltyPoints } from "./CustomerLoyaltyWalletPage";

const CUSTOMER = { id: "auth-customer", profileId: "profile-customer", isStaff: false, roles: ["customer"] };
const AVAILABLE_WALLET = {
  status: "AVAILABLE" as const,
  reason: null,
  sourceMode: "APP_ONLY" as const,
  sourceAsOf: "2026-12-11T00:00:00.000Z",
  wallets: [
    { currency: "YER", pointsBalance: "1200.2500", pointsEarned: "1500.5000", entryCount: 3 },
    { currency: "USD", pointsBalance: "22.75", pointsEarned: "30.00", entryCount: 2 },
  ],
  history: [{
    currency: "YER",
    eventType: "payment_recorded" as const,
    pointsDelta: "1200.2500",
    occurredAt: "2026-12-10T12:00:00.000Z",
    description: "نقاط مقابل فاتورة مسددة",
  }, {
    currency: "YER",
    eventType: "credit_memo_posted" as const,
    pointsDelta: "-100.0000",
    occurredAt: "2026-12-10T13:00:00.000Z",
    description: "تسوية نقاط بسبب مرتجع معتمد",
  }],
  redemptionEnabled: false as const,
  asOf: "2026-12-11T01:00:00.000Z",
};
afterEach(() => cleanup());

describe("customer loyalty wallet page", () => {
  beforeEach(() => {
    mocks.user = CUSTOMER;
    mocks.ready = true;
    mocks.sessionRevision = 1;
    mocks.fetchWallet.mockReset().mockResolvedValue(AVAILABLE_WALLET);
  });

  it("displays separate server balances and immutable financial-event history per currency", async () => {
    render(<CustomerLoyaltyWalletPage />);
    expect(await screen.findByRole("heading", { name: "محفظة نقاط الولاء" })).toBeInTheDocument();
    expect(screen.getByText("محفظة YER")).toBeInTheDocument();
    expect(screen.getByText("محفظة USD")).toBeInTheDocument();
    expect(screen.getByLabelText("رصيد النقاط YER")).toHaveTextContent(formatCustomerLoyaltyPoints("1200.2500"));
    expect(screen.getByLabelText("رصيد النقاط USD")).toHaveTextContent(formatCustomerLoyaltyPoints("22.75"));
    expect(screen.getByText("نقاط مقابل فاتورة مسددة")).toBeInTheDocument();
    expect(screen.getByText("تسوية نقاط بسبب مرتجع معتمد")).toBeInTheDocument();
    expect(screen.getByText("−١٠٠")).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent("لا يوجد استبدال نقاط");
    expect(screen.queryByRole("button", { name: /استبدال|استخدام النقاط/ })).not.toBeInTheDocument();
    expect(mocks.fetchWallet).toHaveBeenCalledTimes(1);
  });

  it("never displays a wallet balance when the configured financial source is unavailable or stale", async () => {
    mocks.fetchWallet.mockResolvedValue({
      ...AVAILABLE_WALLET,
      status: "STALE",
      reason: "EXTERNAL_SOURCE_STALE",
      sourceMode: "ONYX",
      wallets: [],
      history: [],
    });
    render(<CustomerLoyaltyWalletPage />);
    expect(await screen.findByRole("status")).toHaveTextContent("آخر مزامنة للمصدر الخارجي قديمة");
    expect(screen.queryByText("1200.2500")).not.toBeInTheDocument();
    expect(screen.queryByText("22.75")).not.toBeInTheDocument();
  });

  it("does not fetch the wallet for staff or non-customer identities", async () => {
    mocks.user = { ...CUSTOMER, isStaff: true, roles: ["admin"] };
    render(<CustomerLoyaltyWalletPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("لا تملك صلاحية عرض محفظة نقاط العميل");
    expect(mocks.fetchWallet).not.toHaveBeenCalled();
  });

  it("requires authentication and keeps a truthful failure with retry", async () => {
    mocks.user = null;
    const { rerender } = render(<CustomerLoyaltyWalletPage />);
    expect(screen.getByText("تسجيل الدخول")).toBeInTheDocument();

    mocks.user = CUSTOMER;
    mocks.fetchWallet.mockRejectedValueOnce(new Error("تعذر الوصول إلى محفظة النقاط"))
      .mockResolvedValueOnce(AVAILABLE_WALLET);
    rerender(<CustomerLoyaltyWalletPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("تعذر الوصول إلى محفظة النقاط");
    fireEvent.click(screen.getByRole("button", { name: "إعادة المحاولة" }));
    await waitFor(() => expect(screen.getByText("محفظة YER")).toBeInTheDocument());
    expect(mocks.fetchWallet).toHaveBeenCalledTimes(2);
  });

  it("formats large decimal point totals without floating-point rounding", () => {
    expect(formatCustomerLoyaltyPoints("123456789012345678.1250")).toBe("١٢٣٬٤٥٦٬٧٨٩٬٠١٢٬٣٤٥٬٦٧٨٫١٢٥");
    expect(formatCustomerLoyaltyPoints("0.0001")).toBe("٠٫٠٠٠١");
    expect(formatCustomerLoyaltyPoints("-100.0000")).toBe("−١٠٠");
  });
});
