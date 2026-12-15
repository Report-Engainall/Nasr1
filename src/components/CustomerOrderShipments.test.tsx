// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase", () => ({ supabase: { rpc } }));

import {
  CustomerOrderShipments,
  parseCustomerShipmentProjection,
} from "./CustomerOrderShipments";

const ORDER_ID = "10000000-0000-4000-8000-000000000001";
const SHIPMENT_ID = "20000000-0000-4000-8000-000000000001";
const EVENT_ID = "30000000-0000-4000-8000-000000000001";
const AS_OF = "2026-12-11T03:00:00.000Z";
const projection = {
  order_id: ORDER_ID,
  order_number: "AGH-2026-0012",
  shipments: [{
    id: SHIPMENT_ID,
    carrier_name: "ناقل الأغبري",
    tracking_reference: "TRK-12345",
    estimated_delivery_at: "2026-12-12T12:00:00.000Z",
    created_at: AS_OF,
    events: [{
      id: EVENT_ID,
      event_type: "in_transit",
      customer_message: "غادرت الشحنة مركز الفرز.",
      occurred_at: AS_OF,
    }],
  }],
};

beforeEach(() => {
  rpc.mockReset().mockResolvedValue({ data: projection, error: null });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("customer order shipment tracking projection", () => {
  it("parses only the customer-safe fields returned for the requested order", () => {
    const parsed = parseCustomerShipmentProjection({
      ...projection,
      internal_created_by_profile_id: "must-not-be-rendered",
      shipments: [{
        ...projection.shipments[0],
        organization_id: "internal-tenant-id",
        warehouse_id: "internal-warehouse-id",
        internal_operations_note: "secret",
        events: [{
          ...projection.shipments[0].events[0],
          created_by_profile_id: "internal-actor",
          internal_event_note: "secret event",
        }],
      }],
    }, ORDER_ID);
    expect(parsed).toEqual(projection);
    expect(JSON.stringify(parsed)).not.toContain("internal");
  });

  it("rejects a projection for another order and unknown event types", () => {
    expect(() => parseCustomerShipmentProjection({
      ...projection,
      order_id: "10000000-0000-4000-8000-000000000002",
    }, ORDER_ID)).toThrow(/هذا الطلب/);

    expect(() => parseCustomerShipmentProjection({
      ...projection,
      shipments: [{
        ...projection.shipments[0],
        events: [{ ...projection.shipments[0].events[0], event_type: "warehouse_picked" }],
      }],
    }, ORDER_ID)).toThrow(/حدث تتبع/);
  });

  it("rejects invalid tracking dates and malformed optional fields", () => {
    expect(() => parseCustomerShipmentProjection({
      ...projection,
      shipments: [{
        ...projection.shipments[0],
        estimated_delivery_at: "tomorrow-ish",
      }],
    }, ORDER_ID)).toThrow(/موعد التسليم/);

    expect(() => parseCustomerShipmentProjection({
      ...projection,
      shipments: [{
        ...projection.shipments[0],
        tracking_reference: "",
      }],
    }, ORDER_ID)).toThrow(/مرجع التتبع/);
  });

  it("reads through the customer-scoped RPC using only the order ID and displays the server timeline", async () => {
    render(<CustomerOrderShipments orderId={ORDER_ID} />);
    expect(await screen.findByText("الشحنة في الطريق")).toBeInTheDocument();
    expect(screen.getByText("ناقل الأغبري")).toBeInTheDocument();
    expect(screen.getByText("TRK-12345")).toBeInTheDocument();
    expect(screen.getByText("غادرت الشحنة مركز الفرز.")).toBeInTheDocument();
    expect(rpc).toHaveBeenCalledWith("get_customer_order_shipments", {
      p_order_id: ORDER_ID,
    });
  });

  it("renders a real empty state rather than inventing shipments", async () => {
    rpc.mockResolvedValueOnce({
      data: { order_id: ORDER_ID, order_number: "AGH-2026-0012", shipments: [] },
      error: null,
    });
    render(<CustomerOrderShipments orderId={ORDER_ID} />);
    expect(await screen.findByText("لا توجد شحنة مسجلة لهذا الطلب حتى الآن.")).toBeInTheDocument();
    expect(screen.queryByText("TRK-12345")).not.toBeInTheDocument();
  });

  it("fails closed on authorization or server errors and offers a real retry", async () => {
    rpc.mockRejectedValueOnce(new Error("permission denied"));
    render(<CustomerOrderShipments orderId={ORDER_ID} />);
    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent("تعذر تحميل سجل الشحنات");
    expect(screen.queryByText("TRK-12345")).not.toBeInTheDocument();

    rpc.mockResolvedValueOnce({ data: projection, error: null });
    fireEvent.click(screen.getByRole("button", { name: "إعادة المحاولة" }));
    expect(await screen.findByText("TRK-12345")).toBeInTheDocument();
  });

  it("does not show private operational fields even if an unexpected server field is present", async () => {
    rpc.mockResolvedValueOnce({
      data: {
        ...projection,
        shipments: [{
          ...projection.shipments[0],
          warehouse_id: "private-warehouse",
          stock_batch_id: "private-batch",
          creator_profile_id: "private-creator",
        }],
      },
      error: null,
    });
    render(<CustomerOrderShipments orderId={ORDER_ID} />);
    expect(await screen.findByText("TRK-12345")).toBeInTheDocument();
    expect(screen.queryByText(/private-/)).not.toBeInTheDocument();
  });
});
