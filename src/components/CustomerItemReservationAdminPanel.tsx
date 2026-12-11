import { useCallback, useEffect, useState } from "react";
import { CalendarClock, RefreshCw, ShieldCheck } from "lucide-react";
import { Button, Empty, ErrorBox, Loading } from "@/components/AdminPages";
import { supabase } from "@/lib/supabase";

type ReservationBranchRow = {
  branchId: string;
  branchName: string;
  policyEnabled: boolean;
  holdDurationMinutes: number | null;
  policyRevision: number | null;
  assignedToCustomer: boolean;
  policyIdempotencyKey: string;
  accessIdempotencyKey: string;
};

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createReservationAdminIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || typeof cryptoApi.randomUUID !== "function") {
    throw new Error("تعذر إنشاء مفتاح آمن لحفظ إعدادات الحجز؛ استخدم متصفحًا آمنًا ثم أعد المحاولة.");
  }
  return cryptoApi.randomUUID();
}

function parseAdminSettings(value: unknown, expectedCustomerId: string): ReservationBranchRow[] {
  const payload = typeof value === "string" ? JSON.parse(value) as unknown : value;
  if (!isRecord(payload) || payload.customer_id !== expectedCustomerId || !Array.isArray(payload.branches)) {
    throw new Error("أعاد الخادم إعدادات حجز غير مكتملة أو لا تخص هذا العميل.");
  }

  return payload.branches.map((item): ReservationBranchRow => {
    if (!isRecord(item)
      || typeof item.branch_id !== "string"
      || typeof item.branch_name !== "string"
      || typeof item.policy_enabled !== "boolean"
      || typeof item.assigned_to_customer !== "boolean") {
      throw new Error("تعذر التحقق من إعدادات أحد فروع العميل.");
    }
    const duration = item.hold_duration_minutes;
    const revision = item.policy_revision;
    if ((duration !== null && (!Number.isSafeInteger(duration) || Number(duration) <= 0))
      || (revision !== null && (!Number.isSafeInteger(revision) || Number(revision) <= 0))) {
      throw new Error("أعاد الخادم مدة حجز أو إصدار سياسة غير صالح.");
    }
    return {
      branchId: item.branch_id,
      branchName: item.branch_name,
      policyEnabled: item.policy_enabled,
      holdDurationMinutes: typeof duration === "number" ? duration : null,
      policyRevision: typeof revision === "number" ? revision : null,
      assignedToCustomer: item.assigned_to_customer,
      policyIdempotencyKey: createReservationAdminIdempotencyKey(),
      accessIdempotencyKey: createReservationAdminIdempotencyKey(),
    };
  });
}

function readJsonRecord(value: unknown, errorMessage: string): JsonRecord {
  const payload = typeof value === "string" ? JSON.parse(value) as unknown : value;
  if (!isRecord(payload)) throw new Error(errorMessage);
  return payload;
}

export function CustomerItemReservationAdminPanel({ customerId }: { customerId: string }) {
  const [rows, setRows] = useState<ReservationBranchRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "get_admin_customer_item_reservation_settings",
        { p_customer_id: customerId },
      );
      if (rpcError) {
        if (rpcError.code === "42501") {
          setHidden(true);
          setRows([]);
          return;
        }
        throw new Error(rpcError.message || "تعذر تحميل إعدادات حجز العميل.");
      }
      const parsed = parseAdminSettings(data, customerId);
      setRows(parsed);
      setHidden(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحميل إعدادات حجز العميل.");
      setRows([]);
      setHidden(false);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => { void load(); }, [load]);

  function updateRow(
    branchId: string,
    patch: Partial<Pick<ReservationBranchRow, "policyEnabled" | "holdDurationMinutes" | "assignedToCustomer">>,
    operation: "policy" | "access",
  ) {
    const key = createReservationAdminIdempotencyKey();
    setRows((current) => current.map((row) => {
      if (row.branchId !== branchId) return row;
      return operation === "policy"
        ? { ...row, ...patch, policyIdempotencyKey: key }
        : { ...row, ...patch, accessIdempotencyKey: key };
    }));
    setError("");
    setNotice("");
  }

  async function savePolicy(row: ReservationBranchRow) {
    const duration = row.holdDurationMinutes;
    if ((duration !== null && (!Number.isSafeInteger(duration) || duration <= 0))
      || (row.policyEnabled && duration === null)) {
      setError("أدخل مدة حجز صحيحة بالدقائق؛ المدة مطلوبة عند تفعيل سياسة الفرع.");
      return;
    }

    const operationKey = row.branchId + ":policy";
    const nextKey = createReservationAdminIdempotencyKey();
    setSavingKey(operationKey);
    setError("");
    setNotice("");
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "set_customer_item_reservation_policy",
        {
          p_branch_id: row.branchId,
          p_enabled: row.policyEnabled,
          p_hold_duration_minutes: duration,
          p_idempotency_key: row.policyIdempotencyKey,
        },
      );
      if (rpcError) throw new Error(rpcError.message || "تعذر حفظ سياسة الحجز للفرع.");
      const result = readJsonRecord(data, "لم يؤكد الخادم حفظ سياسة الحجز.");
      if (result.branch_id !== row.branchId || result.enabled !== row.policyEnabled
        || !Number.isSafeInteger(result.policy_revision)
        || (result.hold_duration_minutes !== null
          && (!Number.isSafeInteger(result.hold_duration_minutes) || Number(result.hold_duration_minutes) <= 0))) {
        throw new Error("لم تتطابق نتيجة الخادم مع سياسة الفرع المطلوبة؛ لم يتم عرض نجاح غير مؤكد.");
      }

      setRows((current) => current.map((currentRow) => currentRow.branchId !== row.branchId
        ? currentRow
        : {
          ...currentRow,
          policyEnabled: Boolean(result.enabled),
          holdDurationMinutes: typeof result.hold_duration_minutes === "number" ? result.hold_duration_minutes : null,
          policyRevision: Number(result.policy_revision),
          policyIdempotencyKey: nextKey,
        }));
      setNotice("تم حفظ سياسة الحجز للفرع " + row.branchName + " وأكد الخادم رقم إصدارها.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حفظ سياسة الحجز للفرع.");
    } finally {
      setSavingKey(null);
    }
  }

  async function saveBranchAccess(row: ReservationBranchRow) {
    const operationKey = row.branchId + ":access";
    const nextKey = createReservationAdminIdempotencyKey();
    setSavingKey(operationKey);
    setError("");
    setNotice("");
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "set_customer_item_reservation_branch_access",
        {
          p_customer_id: customerId,
          p_branch_id: row.branchId,
          p_enabled: row.assignedToCustomer,
          p_idempotency_key: row.accessIdempotencyKey,
        },
      );
      if (rpcError) throw new Error(rpcError.message || "تعذر حفظ إسناد الفرع للعميل.");
      const result = readJsonRecord(data, "لم يؤكد الخادم حفظ إسناد الفرع.");
      if (result.customer_id !== customerId || result.branch_id !== row.branchId
        || result.enabled !== row.assignedToCustomer) {
        throw new Error("لم تتطابق نتيجة الخادم مع إسناد الفرع المطلوب؛ لم يتم عرض نجاح غير مؤكد.");
      }

      setRows((current) => current.map((currentRow) => currentRow.branchId !== row.branchId
        ? currentRow
        : { ...currentRow, assignedToCustomer: Boolean(result.enabled), accessIdempotencyKey: nextKey }));
      setNotice(row.assignedToCustomer
        ? "تم إسناد الفرع " + row.branchName + " إلى العميل."
        : "تم إلغاء إسناد الفرع " + row.branchName + " من العميل.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حفظ إسناد الفرع للعميل.");
    } finally {
      setSavingKey(null);
    }
  }

  if (hidden) return null;

  return (
    <section className="panel" aria-label="إعدادات حجز الأصناف للعميل">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 0 }}>
            <CalendarClock size={18} /> حجز الأصناف حسب الفرع
          </h3>
          <p className="report-note">
            تُدار سياسة مدة الحجز على مستوى الفرع، ويُدار السماح بالحجز بصورة مستقلة لكل عميل.
            لا يستطيع العميل الحجز ما لم تكن السياسة مفعّلة والفرع مسندًا إلى حسابه.
          </p>
        </div>
        <Button variant="secondary" onClick={() => { void load(); }} disabled={loading || savingKey !== null}>
          <RefreshCw size={15} /> تحديث الإعدادات
        </Button>
      </div>

      {loading ? <Loading /> : error && rows.length === 0 ? (
        <div style={{ display: "grid", gap: 8 }}>
          <ErrorBox message={error} />
          <Button variant="secondary" onClick={() => { void load(); }}>إعادة المحاولة</Button>
        </div>
      ) : rows.length === 0 ? (
        <Empty text="لا توجد فروع نشطة ضمن المؤسسة الحالية." />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {rows.map((row) => {
            const policyBusy = savingKey === row.branchId + ":policy";
            const accessBusy = savingKey === row.branchId + ":access";
            const policyValid = row.holdDurationMinutes === null
              ? !row.policyEnabled
              : Number.isSafeInteger(row.holdDurationMinutes) && row.holdDurationMinutes > 0;
            return (
              <article key={row.branchId} style={{ border: "1px solid var(--border, #d7e1e0)", borderRadius: 10, padding: 12, display: "grid", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <ShieldCheck size={18} />
                  <strong>{row.branchName}</strong>
                  {row.policyRevision !== null ? <small className="badge">إصدار السياسة {row.policyRevision}</small> : null}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
                  <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        checked={row.policyEnabled}
                        disabled={savingKey !== null}
                        onChange={(event) => updateRow(row.branchId, { policyEnabled: event.target.checked }, "policy")}
                      />
                      تفعيل سياسة حجز الأصناف في هذا الفرع
                    </label>
                    <label style={{ display: "grid", gap: 5 }}>
                      <span>مدة الحجز بالدقائق</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={row.holdDurationMinutes ?? ""}
                        disabled={savingKey !== null}
                        onChange={(event) => updateRow(
                          row.branchId,
                          { holdDurationMinutes: event.target.value === "" ? null : Number(event.target.value) },
                          "policy",
                        )}
                        aria-label={"مدة الحجز بالدقائق — " + row.branchName}
                      />
                    </label>
                    <Button
                      variant="secondary"
                      disabled={savingKey !== null || !policyValid}
                      onClick={() => { void savePolicy(row); }}
                    >
                      {policyBusy ? "جارٍ الحفظ…" : "حفظ سياسة الفرع"}
                    </Button>
                  </div>

                  <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
                    <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        checked={row.assignedToCustomer}
                        disabled={savingKey !== null}
                        onChange={(event) => updateRow(row.branchId, { assignedToCustomer: event.target.checked }, "access")}
                      />
                      السماح لهذا العميل بالحجز من الفرع
                    </label>
                    <p className="report-note" style={{ margin: 0 }}>
                      {row.policyEnabled
                        ? "سيتمكن العميل من طلب حجز الأصناف في هذا الفرع بعد حفظ الإسناد."
                        : "إسناد الفرع وحده لا يتيح الحجز؛ يجب تفعيل سياسة الفرع أولًا."}
                    </p>
                    <Button
                      variant="outline"
                      disabled={savingKey !== null}
                      onClick={() => { void saveBranchAccess(row); }}
                    >
                      {accessBusy ? "جارٍ الحفظ…" : "حفظ إسناد العميل"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {error && rows.length > 0 ? <ErrorBox message={error} /> : null}
      {notice ? <p role="status" className="report-note">{notice}</p> : null}
    </section>
  );
}
