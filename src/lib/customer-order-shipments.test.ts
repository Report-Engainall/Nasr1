import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchCustomerOrderShipments,
  parseCustomerOrderShipments,
} from "@/lib/customer-order-shipments";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: { rpc: mocks.rpc } }));

const orderId = "11111111-1111-4111-8111-111111111111";
const shipmentId = "22222222-2222-4222-8222-222222222222";
const eventId = "33333333-3333-4333-8333-333333333333";

function payload(overrides: Record<string, unknown> = {}) {
  return {
    order_id: orderId,
    order_number: "AGH-2026-001",
    organization_id: "must-not-be-projected",
    customer_id: "must-not-be-projected",
    shipments: [{
      id: shipmentId,
      carrier_name: "ناقل موثق",
      tracking_reference: "TRK-2026-001",
      estimated_delivery_at: "2026-12-15T10:00:00Z",
      created_at: "2026-12-11T08:00:00Z",
      created_by_profile_id: "must-not-be-projected",
      events: [{
        id: eventId,
        event_type: "in_transit",
        customer_message: "غادرت الشحنة مركز التوزيع",
        occurred_at: "2026-12-11T09:00:00Z",
        actor_profile_id: "must-not-be-projected",
        audit_id: "must-not-be-projected",
      }],
    }],
    ...overrides,
  };
}

describe("customer order shipment projection", () => {
  beforeEach(() => vi.resetAllMocks());

  it("projects only the customer-safe shipment and event fields", () => {
    const result = parseCustomerOrderShipments(payload(), orderId);
    expect(result).toEqual({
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
    });
    expect(JSON.stringify(result)).not.toMatch(/organization_id|customer_id|actor_profile|audit_id|recorded_at|idempotency_key/i);
  });

  it("keeps carrier, tracking reference and ETA absent when the source has no verified values", () => {
    const row = payload({
      shipments: [{
        id: shipmentId,
        carrier_name: null,
        tracking_reference: null,
        estimated_delivery_at: null,
        created_at: "2026-12-11T08:00:00Z",
        events: [],
      }],
    });
    const result = parseCustomerOrderShipments(row, orderId);
    expect(result.shipments[0]).toMatchObject({
      carrierName: null,
      trackingReference: null,
      estimatedDeliveryAt: null,
      events: [],
    });
  });

  it("rejects an order projection for another order and duplicate shipments/events", () => {
    const otherOrder = "44444444-4444-4444-8444-444444444444";
    expect(() => parseCustomerOrderShipments(payload(), otherOrder)).toThrow("لا تطابق الطلب المطلوب");
    expect(() => parseCustomerOrderShipments(payload({
      shipments: [payload().shipments[0], payload().shipments[0]],
    }), orderId)).toThrow("شحنات مكررة");
    expect(() => parseCustomerOrderShipments(payload({
      shipments: [{
        ...payload().shipments[0],
        events: [payload().shipments[0].events[0], payload().shipments[0].events[0]],
      }],
    }), orderId)).toThrow("أحداث شحن مكررة");
  });

  it("rejects unsupported events, malformed timestamps and out-of-order event histories", () => {
    const event = payload().shipments[0].events[0];
    expect(() => parseCustomerOrderShipments(payload({
      shipments: [{ ...payload().shipments[0], events: [{ ...event, event_type: "staff_private_note" }] }],
    }), orderId)).toThrow("حالة شحنة غير مدعومة");
    expect(() => parseCustomerOrderShipments(payload({
      shipments: [{ ...payload().shipments[0], events: [{ ...event, occurred_at: "not-a-date" }] }],
    }), orderId)).toThrow("توقيت تحديث الشحنة غير صالح");
    expect(() => parseCustomerOrderShipments(payload({
      shipments: [{ ...payload().shipments[0], events: [
        { ...event, id: "55555555-5555-4555-8555-555555555555", occurred_at: "2026-12-11T10:00:00Z" },
        { ...event, id: "66666666-6666-4666-8666-666666666666", occurred_at: "2026-12-11T09:00:00Z" },
      ] }],
    }), orderId)).toThrow("ترتيب أحداث الشحنة غير متسق");
  });

  it("calls only the authenticated customer shipment RPC and hides raw server errors", async () => {
    mocks.rpc.mockResolvedValue({ data: payload(), error: null });
    await expect(fetchCustomerOrderShipments(orderId)).resolves.toMatchObject({
      orderId,
      shipments: [{ id: shipmentId, trackingReference: "TRK-2026-001" }],
    });
    expect(mocks.rpc).toHaveBeenCalledWith("get_customer_order_shipments", { p_order_id: orderId });

    mocks.rpc.mockResolvedValue({ data: null, error: { code: "42501", message: "private database detail" } });
    await expect(fetchCustomerOrderShipments(orderId)).rejects.toThrow("لا تملك صلاحية عرض شحنات هذا الطلب");
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "XX000", message: "private database detail" } });
    await expect(fetchCustomerOrderShipments(orderId)).rejects.toThrow("تعذر تحميل بيانات الشحن من الخادم");
  });
});
