import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarClock, Clock3, PackageCheck, RefreshCw, XCircle } from "lucide-react";
import { Login } from "@/components/Login";
import { useAuth } from "@/lib/auth";
import {
  cancelMyCustomerItemReservation,
  createCustomerReservationIdempotencyKey,
  fetchMyCustomerItemReservations,
  type CustomerItemReservation,
  type CustomerReservationStatus,
} from "@/lib/customer-item-reservations";

const STATUS_LABELS: Record<CustomerReservationStatus, string> = {
  active: "حجز نشط",
  cancelled: "ملغى",
  expired: "انتهت مدته",
  converted: "مرتبط بطلب",
};

function errorMessage(cause: unknown, fallback: string): string {
  if (cause instanceof Error && cause.message.trim()) return cause.message;
  if (cause && typeof cause === "object" && "message" in cause) {
    const message = (cause as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "غير متاح";
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

function formatQuantity(value: string): string {
  const number = Number(value);
  return Number.isFinite(number)
    ? new Intl.NumberFormat("ar-YE", { maximumFractionDigits: 3 }).format(number)
    : value;
}

function ReservationCard({
  reservation,
  busy,
  onCancel,
}: {
  reservation: CustomerItemReservation;
  busy: boolean;
  onCancel: (reservationId: string) => void;
}) {
  const active = reservation.status === "active";
  return (
    <article className="rounded-2xl border bg-card p-5" data-reservation-id={reservation.reservationId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 text-lg font-bold">{reservation.productName}</h2>
          <p className="mb-0 mt-1 text-xs text-muted-foreground">
            رمز الصنف: <bdi>{reservation.itemCode}</bdi>
          </p>
        </div>
        <span
          className={active ? "rounded-full border border-emerald-600/30 bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-800" : "rounded-full border px-3 py-1 text-xs font-bold text-muted-foreground"}
          data-status={reservation.status}
        >
          {STATUS_LABELS[reservation.status]}
        </span>
      </div>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <span className="block text-xs text-muted-foreground">الكمية المحجوزة</span>
          <strong className="mt-1 block tabular-nums">{formatQuantity(reservation.quantity)} {reservation.unitName}</strong>
        </div>
        <div>
          <span className="block text-xs text-muted-foreground">فرع الحجز</span>
          <strong className="mt-1 block">{reservation.branchName}</strong>
        </div>
        <div>
          <span className="block text-xs text-muted-foreground">وقت إنشاء الحجز</span>
          <time className="mt-1 block" dateTime={reservation.createdAt}>{formatDate(reservation.createdAt)}</time>
        </div>
        <div>
          <span className="block text-xs text-muted-foreground">{active ? "موعد انتهاء الحجز" : "موعد انتهاء الحجز المسجل"}</span>
          <time className="mt-1 block" dateTime={reservation.expiresAt}>{formatDate(reservation.expiresAt)}</time>
        </div>
      </div>
      {reservation.status === "converted" ? (
        <p className="mb-0 mt-4 flex items-center gap-2 rounded-lg bg-muted/40 p-3 text-sm">
          <PackageCheck size={16} aria-hidden="true" />
          {reservation.orderNumber
            ? "تم ربط الكمية بالطلب " + reservation.orderNumber + "."
            : "تم ربط الحجز بطلب؛ راجع سجل الطلبات لمعرفة تفاصيله."}
          <Link to="/orders" className="font-bold text-primary underline-offset-4 hover:underline">طلباتي</Link>
        </p>
      ) : null}
      {active ? (
        <div className="mt-4 border-t pt-4">
          <button
            type="button"
            className="btn secondary inline-flex items-center gap-2"
            disabled={busy}
            onClick={() => onCancel(reservation.reservationId)}
          >
            <XCircle size={16} aria-hidden="true" />
            {busy ? "جار إلغاء الحجز..." : "إلغاء الحجز"}
          </button>
        </div>
      ) : null}
    </article>
  );
}

function CustomerItemReservationsWorkspace() {
  const { user, sessionRevision = 0 } = useAuth();
  const [reservations, setReservations] = useState<CustomerItemReservation[]>([]);
  const [asOf, setAsOf] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busyId, setBusyId] = useState("");
  const [failedCancelId, setFailedCancelId] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const pendingCancelKeys = useRef(new Map<string, string>());
  const identityKey = user ? user.id + ":" + user.profileId + ":" + sessionRevision : "anonymous";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setReservations([]);
    setAsOf("");
    setError("");
    void fetchMyCustomerItemReservations()
      .then((snapshot) => {
        if (!active) return;
        setReservations(snapshot.reservations);
        setAsOf(snapshot.asOf);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause, "تعذر تحميل حجوزات حسابك."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [identityKey, retry]);

  async function cancelReservation(reservationId: string) {
    if (busyId) return;
    setBusyId(reservationId);
    setActionError("");
    setFailedCancelId("");
    setNotice("");
    try {
      let key = pendingCancelKeys.current.get(reservationId);
      if (!key) {
        key = createCustomerReservationIdempotencyKey();
        pendingCancelKeys.current.set(reservationId, key);
      }
      const result = await cancelMyCustomerItemReservation(reservationId, key);
      pendingCancelKeys.current.delete(reservationId);
      setFailedCancelId("");
      setNotice(result.cancelled
        ? "أكد الخادم إلغاء الحجز وتحرير الكمية."
        : "الحجز لم يعد نشطاً؛ حالة الخادم الحالية: " + STATUS_LABELS[result.status] + ".");
      setRetry((value) => value + 1);
    } catch {
      // Preserve the key after an ambiguous failure so a retry cannot release stock twice.
      // Never expose raw transport or server diagnostics to the customer.
      setFailedCancelId(reservationId);
      setActionError("تعذر تأكيد إلغاء الحجز؛ أعد المحاولة.");
    } finally {
      setBusyId("");
    }
  }

  const activeCount = reservations.filter((reservation) => reservation.status === "active").length;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-card p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-primary/10 p-3 text-primary"><CalendarClock size={25} aria-hidden="true" /></span>
          <div>
            <h1 className="m-0 text-2xl font-bold">حجوزات الأصناف</h1>
            <p className="mb-0 mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              حجوزات المخزون التي أنشأتها شركتك، وحالتها وموعد انتهائها أو ارتباطها بطلب.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn secondary inline-flex items-center gap-2"
          disabled={loading}
          onClick={() => setRetry((value) => value + 1)}
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          {loading ? "جار التحديث..." : "تحديث الحجوزات"}
        </button>
      </header>

      <aside className="mb-5 flex items-start gap-2 rounded-xl border bg-muted/30 p-4 text-sm leading-6" role="note">
        <Clock3 size={18} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
        <p className="m-0">
          الحجز مؤقت ولا يمثل طلب شراء أو فاتورة أو دفعة. يتحقق الخادم من ملكية الحجز والمخزون، ويحرر الكمية عند الإلغاء أو انتهاء المدة.
        </p>
      </aside>

      {notice ? <p role="status" className="mb-4 rounded-xl border p-4 text-sm">{notice}</p> : null}
      {actionError ? (
        <section role="alert" className="mb-4 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="m-0">{actionError}</p>
          <button type="button" className="btn secondary mt-3" disabled={Boolean(busyId)} onClick={() => {
            if (failedCancelId) void cancelReservation(failedCancelId);
          }}>
            إعادة محاولة الإلغاء
          </button>
        </section>
      ) : null}

      {loading ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground" role="status">
          جار تحميل حجوزاتك من الخادم...
        </div>
      ) : null}
      {error ? (
        <section className="rounded-xl border border-destructive/40 bg-destructive/5 p-5" role="alert">
          <strong>تعذر تحميل الحجوزات</strong>
          <p className="my-2 text-sm">{error}</p>
          <button type="button" className="btn secondary" onClick={() => setRetry((value) => value + 1)}>إعادة المحاولة</button>
        </section>
      ) : null}

      {!loading && !error ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>{reservations.length.toLocaleString("ar-YE")} حجز في السجل · {activeCount.toLocaleString("ar-YE")} نشط</span>
            {asOf ? <span>آخر قراءة: {formatDate(asOf)}</span> : null}
          </div>
          {reservations.length === 0 ? (
            <section className="rounded-2xl border bg-card p-8 text-center">
              <CalendarClock size={32} className="mx-auto text-muted-foreground" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">لا توجد حجوزات مسجلة</h2>
              <p className="mt-2 text-sm text-muted-foreground">ستظهر هنا الحجوزات التي تؤكدها الخوادم لمنتجات وفروع شركتك.</p>
              <Link to="/catalog" className="btn primary mt-4 inline-flex">استعراض المتجر</Link>
            </section>
          ) : (
            <div className="grid gap-4">
              {reservations.map((reservation) => (
                <ReservationCard
                  key={reservation.reservationId}
                  reservation={reservation}
                  busy={busyId === reservation.reservationId}
                  onCancel={(id) => void cancelReservation(id)}
                />
              ))}
            </div>
          )}
        </>
      ) : null}

      <footer className="mt-7 flex flex-wrap gap-3 border-t pt-5 text-sm">
        <Link to="/catalog" className="font-bold text-primary underline-offset-4 hover:underline">العودة إلى المتجر</Link>
        <Link to="/orders" className="font-bold text-primary underline-offset-4 hover:underline">طلباتي</Link>
      </footer>
    </main>
  );
}

export function CustomerItemReservationsPage() {
  const { user, ready, sessionRevision = 0 } = useAuth();
  if (!ready) return <main className="storefront" dir="rtl" role="status">جار التحقق من الحساب...</main>;
  if (!user) return <Login />;
  if (user.isStaff || !user.roles.includes("customer") || !user.profileId) {
    return (
      <main className="storefront mx-auto max-w-3xl p-6" dir="rtl">
        <section className="rounded-xl border bg-card p-6" role="alert">
          لا تملك صلاحية عرض حجوزات العميل.
        </section>
      </main>
    );
  }
  return <CustomerItemReservationsWorkspace key={user.id + ":" + user.profileId + ":" + sessionRevision} />;
}
