import { supabase } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EVENT_TYPES = new Set([
  "prepared",
  "dispatched",
  "in_transit",
  "out_for_delivery",
  "delivery_attempted",
  "delivery_failed",
  "delivered",
  "returned_to_sender",
]);

export type CustomerShipmentEvent = {
  id: string;
  eventType: string;
  customerMessage: string | null;
  occurredAt: string;
};

export type CustomerOrderShipment = {
  id: string;
  carrierName: string | null;
  trackingReference: string | null;
  estimatedDeliveryAt: string | null;
  createdAt: string;
  events: CustomerShipmentEvent[];
};

export type CustomerOrderShipments = {
  orderId: string;
  orderNumber: string;
  shipments: CustomerOrderShipment[];
};

type RpcResult = {
  data: unknown;
  error: { code?: string; message?: string } | null;
};
type RpcInvoker = (name: string, args: Record<string, unknown>) => Promise<RpcResult>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, maximum: number, label: string): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maximum) {
    throw new Error(`أعاد الخادم ${label} غير صالح.`);
  }
  return value.trim();
}

function optionalText(value: unknown, maximum: number, label: string): string | null {
  if (value === null || value === undefined) return null;
  return requiredText(value, maximum, label);
}

function timestamp(value: unknown, label: string): string {
  const result = requiredText(value, 80, label);
  if (!Number.isFinite(Date.parse(result))) throw new Error(`أعاد الخادم ${label} غير صالح.`);
  return result;
}

function parseEvent(value: unknown): CustomerShipmentEvent {
  if (!isRecord(value) || typeof value.id !== "string" || !UUID.test(value.id)) {
    throw new Error("أعاد الخادم حدث شحن غير صالح.");
  }
  const eventType = requiredText(value.event_type, 40, "حالة الشحنة");
  if (!EVENT_TYPES.has(eventType)) throw new Error("أعاد الخادم حالة شحنة غير مدعومة.");
  return {
    id: value.id,
    eventType,
    customerMessage: optionalText(value.customer_message, 500, "رسالة تحديث الشحنة"),
    occurredAt: timestamp(value.occurred_at, "توقيت تحديث الشحنة"),
  };
}

function parseShipment(value: unknown): CustomerOrderShipment {
  if (!isRecord(value) || typeof value.id !== "string" || !UUID.test(value.id) ||
      !Array.isArray(value.events) || value.events.length > 100) {
    throw new Error("أعاد الخادم بيانات شحنة غير صالحة.");
  }
  const events = value.events.map(parseEvent);
  const eventIds = events.map((event) => event.id);
  if (new Set(eventIds).size !== eventIds.length) {
    throw new Error("أعاد الخادم أحداث شحن مكررة.");
  }
  for (let index = 1; index < events.length; index += 1) {
    if (Date.parse(events[index - 1].occurredAt) > Date.parse(events[index].occurredAt)) {
      throw new Error("ترتيب أحداث الشحنة غير متسق.");
    }
  }
  return {
    id: value.id,
    carrierName: optionalText(value.carrier_name, 120, "اسم شركة النقل"),
    trackingReference: optionalText(value.tracking_reference, 160, "رقم تتبع الشحنة"),
    estimatedDeliveryAt: value.estimated_delivery_at === null || value.estimated_delivery_at === undefined
      ? null
      : timestamp(value.estimated_delivery_at, "موعد التسليم المتوقع"),
    createdAt: timestamp(value.created_at, "تاريخ إنشاء الشحنة"),
    events,
  };
}

export function parseCustomerOrderShipments(
  value: unknown,
  expectedOrderId: string,
): CustomerOrderShipments {
  if (!UUID.test(expectedOrderId) || !isRecord(value) || value.order_id !== expectedOrderId ||
      !Array.isArray(value.shipments) || value.shipments.length > 20) {
    throw new Error("استجابة تتبع الشحنات لا تطابق الطلب المطلوب.");
  }
  const orderNumber = requiredText(value.order_number, 80, "رقم الطلب");
  const shipments = value.shipments.map(parseShipment);
  const shipmentIds = shipments.map((shipment) => shipment.id);
  if (new Set(shipmentIds).size !== shipmentIds.length) {
    throw new Error("أعاد الخادم شحنات مكررة للطلب.");
  }

  // Project only customer-safe fields. Internal actor, tenant, audit and source keys
  // deliberately never enter the returned model, even if a server response adds them.
  return { orderId: expectedOrderId, orderNumber, shipments };
}

export async function fetchCustomerOrderShipments(orderId: string): Promise<CustomerOrderShipments> {
  if (!UUID.test(orderId)) throw new Error("معرّف الطلب غير صالح.");
  let response: unknown;
  try {
    response = await (supabase as unknown as { rpc: RpcInvoker }).rpc("get_customer_order_shipments", {
      p_order_id: orderId,
    });
  } catch {
    throw new Error("تعذر تحميل بيانات الشحن من الخادم.");
  }
  if (!isRecord(response)) throw new Error("تعذر تحميل بيانات الشحن من الخادم.");
  const error = isRecord(response.error) ? response.error : null;
  if (error) {
    if (error.code === "42501") {
      throw new Error("لا تملك صلاحية عرض شحنات هذا الطلب.");
    }
    throw new Error("تعذر تحميل بيانات الشحن من الخادم.");
  }
  return parseCustomerOrderShipments(response.data, orderId);
}
