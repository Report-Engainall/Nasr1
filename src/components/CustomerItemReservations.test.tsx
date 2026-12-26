// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: null as null | { id: string; profileId: string; isStaff: boolean; roles: string[] },
  ready: true,
  sessionRevision: 1,
  fetchBranches: vi.fn(),
  createReservation: vi.fn(),
  fetchReservations: vi.fn(),
  cancelReservation: vi.fn(),
  newKey: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: mocks.user, ready: mocks.ready, sessionRevision: mocks.sessionRevision }),
}));
vi.mock("@/components/Login", () => ({ Login: () => <div>تسجيل الدخول</div> }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; [key: string]: unknown }) =>
    <a href={to} {...props}>{children}</a>,
}));
vi.mock("@/lib/customer-item-reservations", () => ({
  fetchMyCustomerReservationBranches: mocks.fetchBranches,
  createMyCustomerItemReservation: mocks.createReservation,
  fetchMyCustomerItemReservations: mocks.fetchReservations,
  cancelMyCustomerItemReservation: mocks.cancelReservation,
  createCustomerReservationIdempotencyKey: mocks.newKey,
}));

import { CustomerItemReservationAction } from "./CustomerItemReservationAction";
import { CustomerItemReservationsPage } from "./CustomerItemReservationsPage";

const CUSTOMER = { id: "auth-customer", profileId: "profile-customer", isStaff: false, roles: ["customer"] };
const BRANCH_ID = "a0000000-0000-4000-8000-000000000001";
const PRODUCT_ID = "a0000000-0000-4000-8000-000000000002";
const RESERVATION_ID = "a0000000-0000-4000-8000-000000000003";
const AS_OF = "2026-12-11T02:00:00.000Z";
const activeReservation = {
  reservationId: RESERVATION_ID,
  productId: PRODUCT_ID,
  productName: "سكر أبيض",
  itemCode: "SUG-001",
  branchId: BRANCH_ID,
  branchName: "فرع صنعاء",
  quantity: "6.000",
  unitName: "كرتون",
  status: "active" as const,
  createdAt: AS_OF,
  expiresAt: "2026-12-11T02:30:00.000Z",
  linkedOrderId: null,
  orderNumber: null,
};
const branchSnapshot = {
  branches: [{ branchId: BRANCH_ID, branchName: "فرع صنعاء", holdDurationMinutes: 30, policyRevision: 1 }],
  asOf: AS_OF,
};

beforeEach(() => {
  mocks.user = CUSTOMER;
  mocks.ready = true;
  mocks.sessionRevision = 1;
  mocks.fetchBranches.mockReset().mockResolvedValue(branchSnapshot);
  mocks.createReservation.mockReset().mockResolvedValue({
    reservationId: RESERVATION_ID,
    status: "active",
    quantity: "6.000",
    unitName: "كرتون",
    expiresAt: "2026-12-11T02:30:00.000Z",
    linkedOrderId: null,
    idempotentReplay: false,
  });
  mocks.fetchReservations.mockReset().mockResolvedValue({ reservations: [activeReservation], asOf: AS_OF });
  mocks.cancelReservation.mockReset().mockResolvedValue({
    reservationId: RESERVATION_ID,
    status: "cancelled",
    cancelled: true,
  });
  mocks.newKey.mockReset().mockReturnValue("reservation-stable-key-0001");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("customer reservation action on product detail", () => {
  it("creates a server-backed hold using the selected sale unit and reuses the same key after a lost reply", async () => {
    mocks.createReservation
      .mockRejectedValueOnce(new Error("connection closed before acknowledgement"))
      .mockResolvedValueOnce({
        reservationId: RESERVATION_ID,
        status: "active",
        quantity: "6.000",
        unitName: "كرتون",
        expiresAt: "2026-12-11T02:30:00.000Z",
        linkedOrderId: null,
        idempotentReplay: true,
      });
    render(
      <CustomerItemReservationAction
        productId={PRODUCT_ID}
        quantity={6}
        unitName="كرتون"
      />,
    );

    expect(await screen.findByLabelText("فرع الحجز")).toHaveValue(BRANCH_ID);
    fireEvent.click(screen.getByRole("button", { name: /احجز.*كرتون/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("connection closed before acknowledgement");

    fireEvent.click(screen.getByRole("button", { name: /احجز.*كرتون/ }));
    expect(await screen.findByText(/تم تأكيد الحجز من الخادم/)).toBeInTheDocument();
    expect(screen.getByText(/إعادة آمنة للطلب السابق/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "عرض حجوزاتي" })).toHaveAttribute("href", "/reservations");
    expect(mocks.createReservation).toHaveBeenCalledTimes(2);
    expect(mocks.createReservation).toHaveBeenNthCalledWith(1, expect.objectContaining({
      productId: PRODUCT_ID,
      branchId: BRANCH_ID,
      quantity: 6,
      unitName: "كرتون",
    }));
    const firstKey = mocks.createReservation.mock.calls[0][0].idempotencyKey;
    const secondKey = mocks.createReservation.mock.calls[1][0].idempotencyKey;
    expect(firstKey).toBe("reservation-stable-key-0001");
    expect(secondKey).toBe(firstKey);
  });

  it("clears branch and reservation result state when the authenticated customer changes", async () => {
    const branchBId = "a0000000-0000-4000-8000-000000000004";
    mocks.fetchBranches
      .mockResolvedValueOnce(branchSnapshot)
      .mockResolvedValueOnce({
        branches: [{
          branchId: branchBId,
          branchName: "فرع عدن",
          holdDurationMinutes: 45,
          policyRevision: 2,
        }],
        asOf: AS_OF,
      });

    const view = render(
      <CustomerItemReservationAction
        productId={PRODUCT_ID}
        quantity={6}
        unitName="كرتون"
      />,
    );
    expect(await screen.findByLabelText("فرع الحجز")).toHaveValue(BRANCH_ID);
    fireEvent.click(screen.getByRole("button", { name: /احجز.*كرتون/ }));
    expect(await screen.findByText(/تم تأكيد الحجز من الخادم/)).toBeInTheDocument();
    expect(screen.getByText(/الكمية المحجوزة: 6\.000 كرتون/)).toBeInTheDocument();

    mocks.user = {
      ...CUSTOMER,
      id: "auth-customer-b",
      profileId: "profile-customer-b",
    };
    mocks.sessionRevision += 1;
    view.rerender(
      <CustomerItemReservationAction
        productId={PRODUCT_ID}
        quantity={6}
        unitName="كرتون"
      />,
    );

    expect(screen.queryByText(/تم تأكيد الحجز من الخادم/)).not.toBeInTheDocument();
    expect(screen.queryByText("فرع صنعاء")).not.toBeInTheDocument();
    expect(await screen.findByLabelText("فرع الحجز")).toHaveValue(branchBId);
    expect(screen.getByRole("option", { name: "فرع عدن" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "فرع صنعاء" })).not.toBeInTheDocument();
  });

  it("does not offer a hold when the server reports no assigned enabled branch", async () => {
    mocks.fetchBranches.mockResolvedValue({ branches: [], asOf: AS_OF });
    render(<CustomerItemReservationAction productId={PRODUCT_ID} quantity={6} unitName="كرتون" />);
    expect(await screen.findByText(/الحجز غير مفعّل لهذا الحساب/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /احجز/ })).not.toBeInTheDocument();
    expect(mocks.createReservation).not.toHaveBeenCalled();
  });

  it("does not call reservation RPCs for a staff identity", () => {
    mocks.user = { ...CUSTOMER, isStaff: true, roles: ["admin"] };
    const { container } = render(<CustomerItemReservationAction productId={PRODUCT_ID} quantity={6} unitName="كرتون" />);
    expect(container).toBeEmptyDOMElement();
    expect(mocks.fetchBranches).not.toHaveBeenCalled();
  });
});

describe("customer reservations page", () => {
  it("shows only server-returned reservations and lets the owner cancel an active hold", async () => {
    mocks.fetchReservations.mockResolvedValue({
      reservations: [activeReservation, {
        ...activeReservation,
        reservationId: "a0000000-0000-4000-8000-000000000005",
        status: "converted",
        linkedOrderId: "a0000000-0000-4000-8000-000000000006",
        orderNumber: "ORD-2026-001",
      }],
      asOf: AS_OF,
    });
    render(<CustomerItemReservationsPage />);

    expect(await screen.findByRole("heading", { name: "حجوزات الأصناف" })).toBeInTheDocument();
    expect(screen.getAllByText("سكر أبيض")).toHaveLength(2);
    expect(screen.getByText(/تم ربط الكمية بالطلب ORD-2026-001/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "إلغاء الحجز" })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "إلغاء الحجز" }));
    await waitFor(() => expect(mocks.cancelReservation).toHaveBeenCalledTimes(1));
    expect(mocks.cancelReservation).toHaveBeenCalledWith(RESERVATION_ID, "reservation-stable-key-0001");
    expect(await screen.findByText("أكد الخادم إلغاء الحجز وتحرير الكمية.")).toBeInTheDocument();
  });

  it("reuses the same cancellation key after an ambiguous failure", async () => {
    mocks.cancelReservation
      .mockRejectedValueOnce({ message: "lost cancellation reply" })
      .mockResolvedValueOnce({ reservationId: RESERVATION_ID, status: "cancelled", cancelled: true });
    mocks.fetchReservations
      .mockResolvedValueOnce({ reservations: [activeReservation], asOf: AS_OF })
      .mockResolvedValueOnce({ reservations: [{ ...activeReservation, status: "cancelled" }], asOf: AS_OF });
    render(<CustomerItemReservationsPage />);
    fireEvent.click(await screen.findByRole("button", { name: "إلغاء الحجز" }));
    const cancellationAlert = await screen.findByRole("alert");
    expect(cancellationAlert).toHaveTextContent("تعذر تأكيد إلغاء الحجز؛ أعد المحاولة.");
    expect(cancellationAlert).not.toHaveTextContent("lost cancellation reply");

    fireEvent.click(screen.getByRole("button", { name: "إعادة محاولة الإلغاء" }));
    await waitFor(() => expect(mocks.cancelReservation).toHaveBeenCalledTimes(2));
    expect(mocks.cancelReservation.mock.calls[0][1]).toBe(mocks.cancelReservation.mock.calls[1][1]);
    expect(await screen.findByText("أكد الخادم إلغاء الحجز وتحرير الكمية.")).toBeInTheDocument();
    expect(await screen.findByText("ملغى")).toBeInTheDocument();
  });

  it("denies staff accounts and does not fetch another customer's reservation history", () => {
    mocks.user = { ...CUSTOMER, isStaff: true, roles: ["manager"] };
    render(<CustomerItemReservationsPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("لا تملك صلاحية عرض حجوزات العميل");
    expect(mocks.fetchReservations).not.toHaveBeenCalled();
  });
});
