import { useCallback, useEffect, useState } from "react";
import { Clock3, PackageCheck, RefreshCw, Truck } from "lucide-react";
import {
  fetchCustomerOrderShipments,
  type CustomerOrderShipments as Shipments,
} from "@/lib/customer-order-shipments";

const EVENT_LABELS: Record<string, string> = {
  prepared: "تم تجهيز الشحنة",
  dispatched: "غادرت الشحنة مركز الإرسال",
  in_transit: "الشحنة في الطريق",
  out_for_delivery: "خرجت الشحنة للتسليم",
  delivery_attempted: "تمت محاولة التسليم",
  delivery_failed: "تعذر إتمام التسليم",
  delivered: "تم تسليم الشحنة",
  returned_to_sender: "أعيدت الشحنة إلى المرسل",
};

function formatShipmentDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("ar-YE", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function ShipmentCard({ shipment, index }: {
  shipment: Shipments["shipments"][number];
  index: number;
}) {
  const latestEvent = shipment.events.at(-1) ?? null;
  return (
    <article
      style={{
        display: "grid",
        gap: 12,
        minWidth: 0,
        padding: 14,
        border: "1px solid #dce9e7",
        borderRadius: 12,
        background: "#fff",
      }}
      aria-label={`الشحنة ${index + 1}`}
    >
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <strong style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#174b42" }}>
          <PackageCheck size={17} aria-hidden="true" />
          الشحنة {index + 1}
        </strong>
        {latestEvent ? (
          <span role="status" style={{ color: "#087f70", fontSize: 13, fontWeight: 750 }}>
            {EVENT_LABELS[latestEvent.eventType]}
          </span>
        ) : null}
      </header>

      {(shipment.carrierName || shipment.trackingReference || shipment.estimatedDeliveryAt) ? (
        <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,190px),1fr))", gap: 10, margin: 0 }}>
          {shipment.carrierName ? (
            <div style={{ display: "grid", gap: 3 }}>
              <dt style={{ color: "#627875", fontSize: 12 }}>شركة النقل</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{shipment.carrierName}</dd>
            </div>
          ) : null}
          {shipment.trackingReference ? (
            <div style={{ display: "grid", gap: 3 }}>
              <dt style={{ color: "#627875", fontSize: 12 }}>رقم التتبع</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}><bdi dir="ltr">{shipment.trackingReference}</bdi></dd>
            </div>
          ) : null}
          {shipment.estimatedDeliveryAt ? (
            <div style={{ display: "grid", gap: 3 }}>
              <dt style={{ color: "#627875", fontSize: 12 }}>موعد التسليم المتوقع</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{formatShipmentDate(shipment.estimatedDeliveryAt)}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <div>
        <h4 style={{ display: "flex", alignItems: "center", gap: 7, margin: "0 0 8px", color: "#435c58", fontSize: 13 }}>
          <Clock3 size={15} aria-hidden="true" /> سجل حركة الشحنة
        </h4>
        {shipment.events.length > 0 ? (
          <ol style={{ display: "grid", gap: 9, margin: 0, paddingInlineStart: 22 }}>
            {shipment.events.map((event) => (
              <li key={event.id} style={{ paddingInlineStart: 3 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{EVENT_LABELS[event.eventType]}</div>
                <time dateTime={event.occurredAt} style={{ display: "block", color: "#71827f", fontSize: 11, marginTop: 2 }}>
                  {formatShipmentDate(event.occurredAt)}
                </time>
                {event.customerMessage ? (
                  <p style={{ margin: "5px 0 0", color: "#536b66", fontSize: 13, lineHeight: 1.7 }}>
                    {event.customerMessage}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <p style={{ margin: 0, color: "#71827f", fontSize: 13 }}>لم تُسجّل أحداث لهذه الشحنة بعد.</p>
        )}
      </div>
    </article>
  );
}

export function CustomerOrderShipments({ orderId }: { orderId: string }) {
  const [data, setData] = useState<Shipments | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchCustomerOrderShipments(orderId);
      setData(result);
    } catch (cause) {
      setData(null);
      setError(cause instanceof Error ? cause.message : "تعذر تحميل بيانات الشحن من الخادم.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setData(null);
    void fetchCustomerOrderShipments(orderId).then((result) => {
      if (active) setData(result);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : "تعذر تحميل بيانات الشحن من الخادم.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [orderId, retryKey]);

  return (
    <section
      data-testid="customer-order-shipments"
      aria-labelledby="customer-order-shipments-title"
      style={{ display: "grid", gap: 12, marginBottom: 16, padding: 16, border: "1px solid #dce9e7", borderRadius: 14, background: "#f8fbfa" }}
    >
      <header style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <Truck size={19} aria-hidden="true" color="#087f70" />
        <div>
          <h2 id="customer-order-shipments-title" style={{ margin: 0, fontSize: 17 }}>تتبع الشحنات</h2>
          <p style={{ margin: "4px 0 0", color: "#687d78", fontSize: 12 }}>
            سجل الشحنات وحركات التوصيل المؤكدة لهذا الطلب.
          </p>
        </div>
      </header>

      {loading ? <p role="status" style={{ margin: 0 }}>جار تحميل بيانات الشحن...</p> : null}

      {error ? (
        <div role="alert" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <span>{error}</span>
          <button type="button" className="sf-btn-secondary" onClick={() => setRetryKey((value) => value + 1)}>
            <RefreshCw size={14} aria-hidden="true" /> إعادة المحاولة
          </button>
        </div>
      ) : null}

      {!loading && !error && data?.shipments.length === 0 ? (
        <p role="status" style={{ margin: 0, color: "#71827f", fontSize: 13 }}>
          لا توجد بيانات شحن مرتبطة بهذا الطلب حتى الآن.
        </p>
      ) : null}

      {!loading && !error && data?.shipments.length ? (
        <div style={{ display: "grid", gap: 10 }}>
          {data.shipments.map((shipment, index) => (
            <ShipmentCard key={shipment.id} shipment={shipment} index={index} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
