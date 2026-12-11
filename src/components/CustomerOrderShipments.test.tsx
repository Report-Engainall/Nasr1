// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CustomerOrderShipments } from "@/components/CustomerOrderShipments";
import { fetchCustomerOrderShipments } from "@/lib/customer-order-shipments";

vi.mock("@/lib/customer-order-shipments", () => ({
  fetchCustomerOrderShipments: vi.fn(),
}));

const orderId = "11111111-1111-4111-8111-111111111111";
const shipmentId = "22222222-2222-4222-8222-222222222222";
const eventId = "33333333-3333-4333-8333-333333333333";
const fetchShipments = vi.mocked(fetchCustomerOrderShipments);

const shipmentPayload = {
  orderId,
  orderNumber: "AGH-2026-001",
  shipments: [{
    id: shipmentId,
    carrierName: "ناقل موثق",
    trackingReference: "TRK-2026-001",
    estimatedDeliveryAt: "2026-12-15T10:00:00Z",
    createdAt: "2026-12-11T08:00:00Z",
    events: [{
      id: eventId,
      eventType: "in_transit",
      customerMessage: "غادرت الشحنة مركز التوزيع",
      occurredAt: "2026-12-11T09:00:00Z",
    }],
  }],
};

afterEach(() => cleanup());
beforeEach(() => vi.resetAllMocks());

describe("customer order shipment tracking UI", () => {
  it("renders multiple customer-visible shipments, carrier reference and confirmed events", async () => {
    fetchShipments.mockResolvedValue({
      ...shipmentPayload,
      shipments: [
        ...shipmentPayload.shipments,
        {
          id: "44444444-4444-4444-8444-444444444444",
          carrierName: null,
          trackingReference: null,
          estimatedDeliveryAt: null,
          createdAt: "2026-12-11T08:30:00Z",
          events: [],
        },
      ],
    });
    render(<CustomerOrderShipments orderId={orderId} />);

    expect(await screen.findByText("ناقل موثق")).toBeInTheDocument();
    expect(screen.getByText("TRK-2026-001")).toBeInTheDocument();
    expect(screen.getByText("غادرت الشحنة مركز التوزيع")).toBeInTheDocument();
    expect(screen.getByText("موعد التسليم المتوقع")).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "الشحنة 2" })).toHaveTextContent("لم تُسجّل أحداث لهذه الشحنة بعد.");
    expect(screen.getByTestId("customer-order-shipments")).toBeInTheDocument();
    expect(fetchShipments).toHaveBeenCalledWith(orderId);
  });

  it("does not invent carrier, tracking reference or ETA when the server returns null", async () => {
    fetchShipments.mockResolvedValue({
      ...shipmentPayload,
      shipments: [{
        id: shipmentId,
        carrierName: null,
        trackingReference: null,
        estimatedDeliveryAt: null,
        createdAt: "2026-12-11T08:00:00Z",
        events: [],
      }],
    });
    render(<CustomerOrderShipments orderId={orderId} />);

    expect(await screen.findByRole("article", { name: "الشحنة 1" })).toBeInTheDocument();
    expect(screen.queryByText("شركة النقل")).not.toBeInTheDocument();
    expect(screen.queryByText("رقم التتبع")).not.toBeInTheDocument();
    expect(screen.queryByText("موعد التسليم المتوقع")).not.toBeInTheDocument();
  });

  it("shows a retryable server failure and retries the same order projection", async () => {
    fetchShipments.mockRejectedValueOnce(new Error("تعذر تحميل بيانات الشحن من الخادم"))
      .mockResolvedValueOnce(shipmentPayload);
    render(<CustomerOrderShipments orderId={orderId} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("تعذر تحميل بيانات الشحن من الخادم");
    fireEvent.click(screen.getByRole("button", { name: /إعادة المحاولة/ }));
    expect(await screen.findByText("TRK-2026-001")).toBeInTheDocument();
    await waitFor(() => expect(fetchShipments).toHaveBeenCalledTimes(2));
    expect(fetchShipments).toHaveBeenNthCalledWith(2, orderId);
  });

  it("clears previous shipment data when the viewed order changes", async () => {
    fetchShipments.mockResolvedValueOnce(shipmentPayload).mockResolvedValueOnce({
      orderId: "55555555-5555-4555-8555-555555555555",
      orderNumber: "AGH-2026-002",
      shipments: [],
    });
    const { rerender } = render(<CustomerOrderShipments orderId={orderId} />);
    expect(await screen.findByText("TRK-2026-001")).toBeInTheDocument();
    rerender(<CustomerOrderShipments orderId="55555555-5555-4555-8555-555555555555" />);
    expect(await screen.findByText("لا توجد بيانات شحن مرتبطة بهذا الطلب حتى الآن.")).toBeInTheDocument();
    expect(screen.queryByText("TRK-2026-001")).not.toBeInTheDocument();
  });
});
