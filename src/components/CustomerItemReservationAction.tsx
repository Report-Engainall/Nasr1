import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarClock, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  createCustomerReservationIdempotencyKey,
  createMyCustomerItemReservation,
  fetchMyCustomerReservationBranches,
  type CustomerItemReservationCreateResult,
  type CustomerReservationBranch,
} from "@/lib/customer-item-reservations";

function formatReservationExpiry(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "وقت غير متاح";
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

type CustomerItemReservationActionProps = {
  productId: string;
  quantity: number;
  unitName: string;
  disabled?: boolean;
};

export function CustomerItemReservationAction(props: CustomerItemReservationActionProps) {
  const { user, ready, sessionRevision = 0 } = useAuth();
  const isCustomer = Boolean(
    ready && user && !user.isStaff && user.roles.includes("customer") && user.profileId,
  );
  if (!isCustomer || !user?.profileId) return null;

  // Remount all reservation state when the authenticated customer changes.
  // This prevents customer A's branches, result, or pending retry key from appearing for B.
  const identityKey = user.id + ":" + user.profileId + ":" + sessionRevision;
  return (
    <CustomerItemReservationActionForIdentity
      key={identityKey}
      {...props}
      identityKey={identityKey}
      profileId={user.profileId}
    />
  );
}

function CustomerItemReservationActionForIdentity({
  productId,
  quantity,
  unitName,
  disabled = false,
  identityKey,
  profileId,
}: CustomerItemReservationActionProps & {
  identityKey: string;
  profileId: string;
}) {
  const [branches, setBranches] = useState<CustomerReservationBranch[] | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [branchError, setBranchError] = useState("");
  const [branchRetry, setBranchRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<CustomerItemReservationCreateResult | null>(null);
  const pendingKey = useRef<{ fingerprint: string; key: string } | null>(null);

  useEffect(() => {
    setResult(null);
    setSubmitError("");
  }, [productId, quantity, unitName, selectedBranchId]);

  useEffect(() => {
    let active = true;
    setBranches(null);
    setSelectedBranchId("");
    setBranchError("");
    setLoadingBranches(true);
    setResult(null);
    setSubmitError("");
    pendingKey.current = null;
    void fetchMyCustomerReservationBranches()
      .then((snapshot) => {
        if (!active) return;
        setBranches(snapshot.branches);
        setSelectedBranchId((current) =>
          snapshot.branches.some((branch) => branch.branchId === current)
            ? current
            : snapshot.branches[0]?.branchId ?? "",
        );
      })
      .catch((cause: unknown) => {
        if (active) {
          setBranchError(cause instanceof Error ? cause.message : "تعذر تحميل فروع الحجز المعتمدة.");
        }
      })
      .finally(() => {
        if (active) setLoadingBranches(false);
      });
    return () => { active = false; };
  }, [identityKey, branchRetry, profileId]);

  async function submitReservation() {
    if (!profileId || !selectedBranchId || disabled || submitting || !Number.isSafeInteger(quantity) || quantity < 1) return;
    setSubmitting(true);
    setSubmitError("");
    setResult(null);
    const fingerprint = JSON.stringify([
      identityKey, productId, selectedBranchId, quantity, unitName,
    ]);
    try {
      if (!pendingKey.current || pendingKey.current.fingerprint !== fingerprint) {
        pendingKey.current = {
          fingerprint,
          key: createCustomerReservationIdempotencyKey(),
        };
      }
      const created = await createMyCustomerItemReservation({
        productId,
        branchId: selectedBranchId,
        quantity,
        unitName,
        idempotencyKey: pendingKey.current.key,
      });
      pendingKey.current = null;
      setResult(created);
    } catch (cause: unknown) {
      // Keep the same key for this exact payload. A lost response must be replayed,
      // never retried as a second stock hold.
      setSubmitError(cause instanceof Error ? cause.message : "تعذر تأكيد الحجز؛ أعد المحاولة بنفس الطلب.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedBranch = branches?.find((branch) => branch.branchId === selectedBranchId) ?? null;
  const resultIsActive = result?.status === "active";

  return (
    <section
      className="sf-detail-reservation"
      aria-labelledby="sf-detail-reservation-title"
      style={{
        display: "grid",
        gap: 10,
        margin: "14px 0 18px",
        padding: 14,
        border: "1px solid var(--aghbari-border, #d7e2dd)",
        borderRadius: 14,
        background: "var(--aghbari-surface, #fff)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <CalendarClock size={20} aria-hidden="true" />
        <div>
          <strong id="sf-detail-reservation-title">حجز الكمية مؤقتاً</strong>
          <div style={{ fontSize: 12, color: "var(--aghbari-muted, #64756e)" }}>
            ثبّت الكمية المتاحة في فرعك لفترة محددة دون إنشاء طلب شراء.
          </div>
        </div>
      </div>

      {loadingBranches ? (
        <p role="status" style={{ margin: 0, fontSize: 13 }}>جار التحقق من فروع الحجز المتاحة لحسابك...</p>
      ) : null}

      {branchError ? (
        <div role="alert" style={{ display: "grid", gap: 7, fontSize: 13 }}>
          <span>تعذر التحقق من إمكانية الحجز: {branchError}</span>
          <button type="button" className="sf-btn-secondary" onClick={() => setBranchRetry((value) => value + 1)}>
            <RefreshCw size={14} aria-hidden="true" /> إعادة المحاولة
          </button>
        </div>
      ) : null}

      {!loadingBranches && !branchError && branches?.length === 0 ? (
        <p role="status" style={{ margin: 0, fontSize: 13 }}>
          الحجز غير مفعّل لهذا الحساب أو لم يُخصص له فرع. يمكنك متابعة الشراء بالمسار المعتاد.
        </p>
      ) : null}

      {!loadingBranches && !branchError && branches && branches.length > 0 ? (
        <>
          <label htmlFor="customer-reservation-branch" style={{ display: "grid", gap: 5, fontSize: 13, fontWeight: 700 }}>
            فرع الحجز
            <select
              id="customer-reservation-branch"
              value={selectedBranchId}
              onChange={(event) => {
                setSelectedBranchId(event.currentTarget.value);
                setResult(null);
                setSubmitError("");
              }}
              disabled={submitting}
              style={{ minHeight: 40, padding: "7px 10px", borderRadius: 8, border: "1px solid var(--aghbari-border, #d7e2dd)", background: "var(--aghbari-surface, #fff)" }}
            >
              {branches.map((branch) => (
                <option key={branch.branchId} value={branch.branchId}>{branch.branchName}</option>
              ))}
            </select>
          </label>
          {selectedBranch ? (
            <p style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, fontSize: 12, color: "var(--aghbari-muted, #64756e)" }}>
              <Clock3 size={14} aria-hidden="true" />
              مدة الحجز المعتمدة لهذا الفرع: {selectedBranch.holdDurationMinutes.toLocaleString("ar-YE")} دقيقة.
            </p>
          ) : null}
          <button
            type="button"
            className="sf-btn-secondary"
            disabled={disabled || submitting || !selectedBranchId}
            onClick={() => void submitReservation()}
          >
            {submitting ? "جار تأكيد الحجز من الخادم..." : "احجز " + quantity.toLocaleString("ar-YE") + " " + unitName}
          </button>
          {submitError ? (
            <p role="alert" style={{ margin: 0, color: "#9b3434", fontSize: 13 }}>{submitError}</p>
          ) : null}
          {result ? (
            <div role={resultIsActive ? "status" : "alert"} style={{ display: "grid", gap: 6, fontSize: 13 }}>
              {resultIsActive ? (
                <>
                  <strong>تم تأكيد الحجز من الخادم{result.idempotentReplay ? " (إعادة آمنة للطلب السابق)" : ""}.</strong>
                  <span>الكمية المحجوزة: {result.quantity} {result.unitName}.</span>
                  <span>ينتهي الحجز: {formatReservationExpiry(result.expiresAt)}.</span>
                </>
              ) : (
                <strong>أعاد الخادم حالة الحجز: {result.status === "cancelled" ? "ملغى" : result.status === "expired" ? "منتهي" : "مرتبط بطلب"}؛ لا نعرضه كحجز نشط.</strong>
              )}
              <Link to={"/reservations" as never} className="font-bold text-primary underline-offset-4 hover:underline">
                عرض حجوزاتي
              </Link>
            </div>
          ) : null}
          <p style={{ display: "flex", alignItems: "flex-start", gap: 6, margin: 0, fontSize: 11, color: "var(--aghbari-muted, #64756e)" }}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>يتحقق الخادم من الكمية في مستودع الفرع المحدد، ومن وحدة البيع والحد الأدنى. لا يُنشئ الحجز طلب شراء أو دفعة، وينتهي تلقائياً حسب سياسة الفرع.</span>
          </p>
        </>
      ) : null}
    </section>
  );
}
