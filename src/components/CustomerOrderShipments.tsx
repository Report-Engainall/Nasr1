import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Truck } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ShipmentEventType =
  | "prepared"
  | "dispatched"
  | "in_transit"
  | "out_for_delivery"
  | "delivery_attempted"
  | "delivery_failed"
  | "delivered"
  | "returned_to_sender";

type CustomerShipmentEvent = {
  id: string;
  event_type: ShipmentEventType;
  customer_message: string | null;
  occurred_at: string;
};

type CustomerShipment = {
  id: string;
  carrier_name: string | null;
  tracking_reference: string | null;
  estimated_delivery_at: string | null;
  created_at: string;
  events: CustomerShipmentEvent[];
};

type CustomerShipmentProjection = {
  order_id: string;
  order_number: string;
  shipments: CustomerShipment[];
};

const EVENT_LABELS: Record<ShipmentEventType, string> = {
  prepared: "تم تجهيز الشحنة",
  dispatched: "غادرت نقطة الإرسال",
  in_transit: "الشحنة في الطريق",
  out_for_delivery: "خرجت للتسليم",
  delivery_attempted: "تمت محاولة التسليم",
  delivery_failed: "تعذر التسليم",
  delivered: "تم التسليم",
  returned_to_sender: "أُعيدت الشحنة إلى المرسل",
};

const EVENT_TYPES = new Set<string>(Object.keys(EVENT_LABELS));
const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));
const validTime = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));

function optionalText(value: unknown, label: string, maxLength: number): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) {
    throw new Error("بيانات الشحنة غير صالحة: " + label);
  }
  return value;
}

export function parseCustomerShipmentProjection(
  value: unknown,
  expectedOrderId: string,
): CustomerShipmentProjection {
  if (!isRecord(value) || value.order_id !== expectedOrderId ||
      typeof value.order_number !== "string" || !value.order_number.trim() ||
      !Array.isArray(value.shipments) || value.shipments.length > 20) {
    throw new Error("لم يؤكد الخادم سجل شحنات هذا الطلب.");
  }

  const shipments = value.shipments.map((raw): CustomerShipment => {
    if (!isRecord(raw) || typeof raw.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw.id) || !validTime(raw.created_at) ||
        !Array.isArray(raw.events) || raw.events.length > 100) {
      throw new Error("أعاد الخادم سجل شحنة غير صالح.");
    }
    if (raw.estimated_delivery_at !== null && !validTime(raw.estimated_delivery_at)) {
      throw new Error("موعد التسليم المتوقع غير صالح.");
    }

    const events = raw.events.map((rawEvent): CustomerShipmentEvent => {
      if (!isRecord(rawEvent) || typeof rawEvent.id !== "string" ||
          !/^[0-9a-f-]{36}$/i.test(rawEvent.id) ||
          typeof rawEvent.event_type !== "string" || !EVENT_TYPES.has(rawEvent.event_type) ||
          !validTime(rawEvent.occurred_at)) {
        throw new Error("أعاد الخادم حدث تتبع غير معروف أو غير صالح.");
      }
      return {
        id: rawEvent.id,
        event_type: rawEvent.event_type as ShipmentEventType,
        customer_message: optionalText(rawEvent.customer_message, "رسالة التتبع", 500),
        occurred_at: rawEvent.occurred_at,
      };
    });

    return {
      id: raw.id,
      carrier_name: optionalText(raw.carrier_name, "اسم الناقل", 120),
      tracking_reference: optionalText(raw.tracking_reference, "مرجع التتبع", 160),
      estimated_delivery_at: raw.estimated_delivery_at,
      created_at: raw.created_at,
      events,
    };
  });

  return { order_id: value.order_id, order_number: value.order_number, shipments };
}

function formatShipmentDate(value: string): string {
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function CustomerOrderShipments({ orderId }: { orderId: string }) {
  const [projection, setProjection] = useState<CustomerShipmentProjection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const sequence = useRef(0);

  const refresh = useCallback(async (manual = false) => {
    const requestId = ++sequence.current;
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      // The RPC derives the customer's organization and customer identity from
      // the authenticated session. The browser supplies only the order ID.
      const { data, error: rpcError } = await supabase.rpc("get_customer_order_shipments", {
        p_order_id: orderId,
      });
      if (rpcError) throw rpcError;
      const next = parseCustomerShipmentProjection(data, orderId);
      if (requestId === sequence.current) setProjection(next);
    } catch {
      if (requestId === sequence.current) {
        setProjection(null);
        setError("تعذر تحميل سجل الشحنات لهذا الطلب من الخادم. أعد المحاولة.");
      }
    } finally {
      if (requestId === sequence.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [orderId]);

  useEffect(() => {
    setProjection(null);
    void refresh();
    return () => { sequence.current += 1; };
  }, [refresh]);

  return (
    <section
      className="no-print"
      aria-labelledby="customer-order-shipments-title"
      style={{
        ...{ border: "1px solid #dce7e7", borderRadius: 14, background: "#fff", padding: 16 },
        marginBottom: 16,
      }}
    >
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h2 id="customer-order-shipments-title" style={{ margin: 0, fontSize: 18 }}>
            <Truck size={18} aria-hidden="true" style={{ verticalAlign: "middle", marginInlineEnd: 7 }} />
            الشحن والتتبع
          </h2>
          <p style={{ margin: "5px 0 0", color: "#647779", fontSize: 12 }}>
            تحديثات الشحنة التي سجلتها الأغبري لهذا الطلب.
          </p>
        </div>
        <button
          type="button"
          className="sf-btn-secondary"
          disabled={loading || refreshing}
          onClick={() => void refresh(true)}
          aria-label="تحديث سجل الشحنات"
        >
          <RefreshCw size={14} aria-hidden="true" />
          {refreshing ? "جار التحديث..." : "تحديث"}
        </button>
      </header>

      {loading ? <p role="status" style={{ marginBottom: 0 }}>جار تحميل سجل الشحنات من الخادم...</p> : null}
      {error ? (
        <div role="alert" style={{ marginTop: 12, color: "#963b30" }}>
          <p style={{ margin: "0 0 8px" }}>{error}</p>
          <button type="button" className="sf-btn-secondary" onClick={() => void refresh(true)}>
            إعادة المحاولة
          </button>
        </div>
      ) : null}
      {!loading && !error && projection?.shipments.length === 0 ? (
        <p role="status" style={{ margin: "14px 0 0", color: "#647779", fontSize: 13 }}>
          لا توجد شحنة مسجلة لهذا الطلب حتى الآن.
        </p>
      ) : null}

      {!loading && !error && projection && projection.shipments.length > 0 ? (
        <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
          {projection.shipments.map((shipment) => (
            <article key={shipment.id} style={{ border: "1px solid #e5eded", borderRadius: 11, padding: 13 }}>
              <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "9px 16px", margin: 0, fontSize: 13 }}>
                <div>
                  <dt style={{ color: "#647779", fontSize: 11 }}>الناقل</dt>
                  <dd style={{ margin: "3px 0 0", fontWeight: 700 }}>{shipment.carrier_name ?? "غير مسجل"}</dd>
                </div>
                <div>
                  <dt style={{ color: "#647779", fontSize: 11 }}>رقم التتبع</dt>
                  <dd dir="ltr" style={{ margin: "3px 0 0", textAlign: "right", fontWeight: 700 }}>
                    {shipment.tracking_reference ?? "غير مسجل"}
                  </dd>
                </div>
                <div>
                  <dt style={{ color: "#647779", fontSize: 11 }}>التسليم المتوقع</dt>
                  <dd style={{ margin: "3px 0 0", fontWeight: 700 }}>
                    {shipment.estimated_delivery_at ? formatShipmentDate(shipment.estimated_delivery_at) : "غير محدد"}
                  </dd>
                </div>
              </dl>

              {shipment.events.length > 0 ? (
                <ol aria-label="تسلسل أحداث الشحنة" style={{ display: "grid", gap: 11, margin: "15px 0 0", paddingInlineStart: 22 }}>
                  {shipment.events.map((event) => (
                    <li key={event.id} style={{ paddingInlineStart: 3 }}>
                      <strong style={{ fontSize: 13 }}>{EVENT_LABELS[event.event_type]}</strong>
                      <time
                        dateTime={event.occurred_at}
                        style={{ display: "block", marginTop: 2, color: "#647779", fontSize: 11 }}
                      >
                        {formatShipmentDate(event.occurred_at)}
                      </time>
                      {event.customer_message ? (
                        <p style={{ margin: "5px 0 0", fontSize: 13, lineHeight: 1.8 }}>
                          {event.customer_message}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p style={{ margin: "12px 0 0", color: "#647779", fontSize: 12 }}>
                  لم تُسجل تحديثات لهذه الشحنة بعد.
                </p>
              )}
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
