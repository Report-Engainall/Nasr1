// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: null as null | { id: string; profileId: string; isStaff: boolean; roles: string[] },
  ready: true,
  sessionRevision: 1,
  fetchReservations: vi.fn(),
  linkReservation: vi.fn(),
  newKey: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: mocks.user, ready: mocks.ready, sessionRevision: mocks.sessionRevision }),
}));
vi.mock("@/lib/customer-item-reservations", () => ({
  fetchMyCustomerItemReservations: mocks.fetchReservations,
  linkMyCustomerItemReservationToOrder: mocks.linkReservation,
  createCustomerReservationIdempotencyKey: mocks.newKey,
}));

import { CustomerOrderReservationLink } from "./CustomerOrderReservationLink";

const CUSTOMER = { id: "auth-customer", profileId: "profile-customer", isStaff: false, roles: ["customer"] };
const ORDER_ID = "a0000000-0000-4000-8000-000000000010";
const PRODUCT_ID = "a0000000-0000-4000-8000-000000000020";
const OTHER_PRODUCT_ID = "a0000000-0000-4000-8000-000000000021";
const RESERVATION_ID = "a0000000-0000-4000-8000-000000000030";
const AS_OF = "2026-12-11T02:00:00.000Z";
const activeReservation = {
  reservationId: RESERVATION_ID,
  productId: PRODUCT_ID,
  productName: "سكر أبيض",
  itemCode: "SUG-001",
  branchId: "a0000000-0000-4000-8000-000000000040",
  branchName: "فرع صنعاء",
  quantity: "6.000",
  unitName: "كرتون",
  status: "active" as const,
  createdAt: AS_OF,
  expiresAt: "2027-01-12T02:00:00.000Z",
  linkedOrderId: null as string | null,
  orderNumber: null as string | null,
};
type ReservationFixture = Omit<typeof activeReservation, "status"> & {
  status: "active" | "cancelled" | "expired" | "converted";
};
const snapshot = (reservations: ReservationFixture[] = [activeReservation]) => ({
  reservations,
  asOf: AS_OF,
});

beforeEach(() => {
  mocks.user = CUSTOMER;
  mocks.ready = true;
  mocks.sessionRevision = 1;
  mocks.fetchReservations.mockReset().mockResolvedValue(snapshot());
  mocks.linkReservation.mockReset().mockResolvedValue({
    reservationId: RESERVATION_ID,
    orderId: ORDER_ID,
    status: "linked",
    expiresAt: "2027-01-12T02:00:00.000Z",
  });
  mocks.newKey.mockReset().mockReturnValue("reservation-link-key-0001");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("linking a customer's own reservation to its own pending order", () => {
  it("shows only active holds for products in this order and hides holds linked elsewhere", async () => {
    mocks.fetchReservations.mockResolvedValueOnce(snapshot([
      activeReservation,
      { ...activeReservation, reservationId: "a0000000-0000-4000-8000-000000000031", productId: OTHER_PRODUCT_ID },
      { ...activeReservation, reservationId: "a0000000-0000-4000-8000-000000000032", linkedOrderId: "a0000000-0000-4000-8000-000000000099" },
      { ...activeReservation, reservationId: "a0000000-0000-4000-8000-000000000033", status: "cancelled" },
    ]));
    render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="pending" productIds={[PRODUCT_ID]} />);

    expect(await screen.findByText("سكر أبيض")).toBeInTheDocument();
    expect(screen.getByText(/6\.000\s+كرتون/)).toHaveTextContent("6.000 كرتون · فرع صنعاء");
    expect(screen.getAllByRole("button", { name: "ربط بالطلب" })).toHaveLength(1);
  });

  it("replays the same idempotency key after a lost acknowledgement and requires server readback", async () => {
    mocks.linkReservation
      .mockRejectedValueOnce(new Error("connection closed after commit"))
      .mockResolvedValueOnce({
        reservationId: RESERVATION_ID,
        orderId: ORDER_ID,
        status: "linked",
        expiresAt: "2027-01-12T02:00:00.000Z",
      });
    mocks.fetchReservations
      .mockResolvedValueOnce(snapshot())
      .mockResolvedValueOnce(snapshot([{ ...activeReservation, linkedOrderId: ORDER_ID }]));

    render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="pending" productIds={[PRODUCT_ID]} />);
    fireEvent.click(await screen.findByRole("button", { name: "ربط بالطلب" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("connection closed after commit");
    fireEvent.click(screen.getByRole("button", { name: "إعادة محاولة الربط بنفس المفتاح" }));

    expect(await screen.findByText("أكد الخادم وسجل الحجوزات ربط الكمية بهذا الطلب.")).toBeInTheDocument();
    expect(mocks.linkReservation).toHaveBeenCalledTimes(2);
    expect(mocks.linkReservation).toHaveBeenNthCalledWith(1, RESERVATION_ID, ORDER_ID, "reservation-link-key-0001");
    expect(mocks.linkReservation).toHaveBeenNthCalledWith(2, RESERVATION_ID, ORDER_ID, "reservation-link-key-0001");
    expect(mocks.fetchReservations).toHaveBeenCalledTimes(2);
  });

  it("does not show success when the link RPC replies but the authoritative reservation readback disagrees", async () => {
    mocks.fetchReservations
      .mockResolvedValueOnce(snapshot())
      .mockResolvedValueOnce(snapshot());
    render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="draft" productIds={[PRODUCT_ID]} />);
    fireEvent.click(await screen.findByRole("button", { name: "ربط بالطلب" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("لم يؤكد سجل حجوزاتك");
    expect(screen.queryByText("أكد الخادم وسجل الحجوزات ربط الكمية بهذا الطلب.")).not.toBeInTheDocument();
  });

  it("does not call customer reservation reads for staff or for orders no longer open to changes", () => {
    mocks.user = { ...CUSTOMER, isStaff: true, roles: ["admin"] };
    const staffView = render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="pending" productIds={[PRODUCT_ID]} />);
    expect(staffView.container).toBeEmptyDOMElement();
    expect(mocks.fetchReservations).not.toHaveBeenCalled();

    mocks.user = CUSTOMER;
    const confirmed = render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="confirmed" productIds={[PRODUCT_ID]} />);
    expect(confirmed.container).toBeEmptyDOMElement();
    expect(mocks.fetchReservations).not.toHaveBeenCalled();
  });

  it("does not expose holds for unrelated products in this customer's reservations", async () => {
    mocks.fetchReservations.mockResolvedValueOnce(snapshot([
      { ...activeReservation, productId: OTHER_PRODUCT_ID },
    ]));
    render(<CustomerOrderReservationLink orderId={ORDER_ID} orderStatus="pending" productIds={[PRODUCT_ID]} />);
    expect(await screen.findByText("لا توجد حجوزات نشطة لأصناف هذا الطلب يمكن ربطها حاليًا.")).toBeInTheDocument();
    expect(screen.queryByText("سكر أبيض")).not.toBeInTheDocument();
  });
});
