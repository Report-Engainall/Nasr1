import { useEffect, useRef, useState } from "react";
import { Link2, RefreshCw, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  createCustomerReservationIdempotencyKey,
  fetchMyCustomerItemReservations,
  linkMyCustomerItemReservationToOrder,
  type CustomerItemReservation,
} from "@/lib/customer-item-reservations";

function formatReservationExpiry(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "وقت غير متاح";
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function CustomerOrderReservationLink({
  orderId,
  orderStatus,
  productIds,
}: {
  orderId: string;
  orderStatus: string;
  productIds: readonly (string | null | undefined)[];
}) {
  const { user, ready, sessionRevision = 0 } = useAuth();
  const isCustomer = Boolean(
    ready && user && !user.isStaff && user.roles.includes("customer") && user.profileId,
  );
  const canLink = orderStatus === "draft" || orderStatus === "pending";
  const allowedProductIds = new Set(productIds.filter((id): id is string => typeof id === "string"));
  const productIdsKey = [...allowedProductIds].sort().join(":");
  const identityKey = user ? user.id + ":" + user.profileId + ":" + sessionRevision : "anonymous";
  const [reservations, setReservations] = useState<CustomerItemReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [failedId, setFailedId] = useState("");
  const [revision, setRevision] = useState(0);
  const requestKeys = useRef(new Map<string, { fingerprint: string; key: string }>());

  useEffect(() => {
    let active = true;
    setError("");
    setReservations([]);
    requestKeys.current.clear();
    if (!isCustomer || !canLink || !productIdsKey) {
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    void fetchMyCustomerItemReservations()
      .then((snapshot) => {
        if (active) setReservations(snapshot.reservations);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "تعذر تحميل حجوزات حسابك.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [identityKey, isCustomer, canLink, productIdsKey, revision]);

  if (!isCustomer || !canLink || allowedProductIds.size === 0) return null;

  const relevantReservations = reservations.filter((reservation) =>
    allowedProductIds.has(reservation.productId) &&
    reservation.status === "active" &&
    Date.parse(reservation.expiresAt) > Date.now() &&
    (reservation.linkedOrderId === null || reservation.linkedOrderId === orderId),
  );

  async function refreshReservations() {
    setRefreshing(true);
    setError("");
    try {
      const snapshot = await fetchMyCustomerItemReservations();
      setReservations(snapshot.reservations);
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث حجوزات حسابك.");
    } finally {
      setRefreshing(false);
    }
  }

  async function linkReservation(reservation: CustomerItemReservation) {
    if (busyId) return;
    const fingerprint = JSON.stringify([identityKey, orderId, reservation.reservationId]);
    let pending = requestKeys.current.get(reservation.reservationId);
    if (!pending || pending.fingerprint !== fingerprint) {
      try {
        pending = { fingerprint, key: createCustomerReservationIdempotencyKey() };
        requestKeys.current.set(reservation.reservationId, pending);
      } catch (cause: unknown) {
        setActionError(cause instanceof Error ? cause.message : "تعذر إنشاء مفتاح آمن للربط.");
        setFailedId(reservation.reservationId);
        return;
      }
    }

    setBusyId(reservation.reservationId);
    setFailedId("");
    setActionError("");
    setNotice("");
    try {
      await linkMyCustomerItemReservationToOrder(
        reservation.reservationId,
        orderId,
        pending.key,
      );
      // A successful mutation acknowledgement is not enough: require an authoritative
      // readback showing this customer's reservation linked to this exact order.
      const snapshot = await fetchMyCustomerItemReservations();
      const persisted = snapshot.reservations.find((item) =>
        item.reservationId === reservation.reservationId &&
        item.linkedOrderId === orderId &&
        item.status === "active",
      );
      if (!persisted) throw new Error("لم يؤكد سجل حجوزاتك ربط الحجز بهذا الطلب؛ أعد المحاولة بالمفتاح نفسه.");
      requestKeys.current.delete(reservation.reservationId);
      setReservations(snapshot.reservations);
      setNotice("أكد الخادم وسجل الحجوزات ربط الكمية بهذا الطلب.");
    } catch (cause: unknown) {
      setFailedId(reservation.reservationId);
      setActionError(cause instanceof Error ? cause.message : "تعذر تأكيد ربط الحجز؛ أعد المحاولة.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section
      className="no-print"
      aria-labelledby="customer-order-reservations-title"
      style={{ border: "1px solid #d9e6df", borderRadius: 14, padding: 16, marginBottom: 16, background: "#fff" }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div>
          <h2 id="customer-order-reservations-title" style={{ margin: 0, fontSize: 17 }}>حجوزات أصناف هذا الطلب</h2>
          <p style={{ margin: "5px 0 0", color: "#64756e", fontSize: 12 }}>
            اربط حجزك النشط بهذا الطلب قبل اعتماده؛ يتحقق الخادم من الكمية والوحدة وملكية الطلب.
          </p>
        </div>
        <button type="button" className="sf-btn-secondary" disabled={loading || refreshing} onClick={() => void refreshReservations()}>
          <RefreshCw size={14} aria-hidden="true" />
          {refreshing ? "جار التحديث..." : "تحديث"}
        </button>
      </header>

      {loading ? <p role="status" style={{ marginBottom: 0 }}>جار تحميل حجوزات هذا العميل...</p> : null}
      {error ? <p role="alert" style={{ color: "#963b30" }}>{error}</p> : null}
      {actionError ? (
        <div role="alert" style={{ color: "#963b30", marginTop: 10 }}>
          <p style={{ margin: 0 }}>{actionError}</p>
          {failedId ? (
            <button
              type="button"
              className="sf-btn-secondary"
              style={{ marginTop: 8 }}
              disabled={Boolean(busyId)}
              onClick={() => {
                const reservation = relevantReservations.find((item) => item.reservationId === failedId);
                if (reservation) void linkReservation(reservation);
              }}
            >
              إعادة محاولة الربط بنفس المفتاح
            </button>
          ) : null}
        </div>
      ) : null}
      {notice ? <p role="status" style={{ color: "#17684d" }}>{notice}</p> : null}

      {!loading && !error && relevantReservations.length === 0 ? (
        <p role="status" style={{ margin: "12px 0 0", color: "#64756e", fontSize: 13 }}>
          لا توجد حجوزات نشطة لأصناف هذا الطلب يمكن ربطها حاليًا.
        </p>
      ) : null}

      {relevantReservations.length > 0 ? (
        <div style={{ display: "grid", gap: 9, marginTop: 12 }}>
          {relevantReservations.map((reservation) => {
            const linked = reservation.linkedOrderId === orderId;
            const busy = busyId === reservation.reservationId;
            return (
              <article key={reservation.reservationId} style={{ border: "1px solid #e7efea", borderRadius: 10, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <strong>{reservation.productName}</strong>
                    <div style={{ marginTop: 4, color: "#64756e", fontSize: 12 }}>
                      {reservation.quantity} {reservation.unitName} · {reservation.branchName}
                    </div>
                    <div style={{ marginTop: 3, color: "#64756e", fontSize: 11 }}>
                      ينتهي {formatReservationExpiry(reservation.expiresAt)}
                    </div>
                  </div>
                  {linked ? (
                    <span role="status" style={{ color: "#17684d", fontWeight: 700, fontSize: 13 }}>مرتبط بهذا الطلب</span>
                  ) : (
                    <button type="button" className="sf-btn-secondary" disabled={Boolean(busyId)} onClick={() => void linkReservation(reservation)}>
                      <Link2 size={14} aria-hidden="true" />
                      {busy ? "جار الربط والتحقق..." : "ربط بالطلب"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      <p style={{ display: "flex", alignItems: "flex-start", gap: 6, margin: "12px 0 0", color: "#64756e", fontSize: 11 }}>
        <ShieldCheck size={14} aria-hidden="true" />
        <span>لا ينشئ الربط حجزًا ثانيًا ولا حركة مخزون؛ ينقل الخادم الحجز المعتمد إلى الطلب عند تأكيده.</span>
      </p>
    </section>
  );
}
