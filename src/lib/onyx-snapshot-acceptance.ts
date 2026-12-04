export type OnyxStagedSnapshotKind = "products" | "customers" | "inventory" | "product_units";

/**
 * ProductUnits snapshots may contain review-only metadata warnings; the
 * server-side application RPC accepts completed_with_warnings. StockBalances
 * keeps its stricter completion gate until its reconciliation contract says otherwise.
 */
export function isOnyxSnapshotReadyForApplication(
  kind: OnyxStagedSnapshotKind,
  status: string,
  snapshotId: string | null | undefined,
): boolean {
  if (!snapshotId) return false;
  if (status === "completed") return true;
  return kind === "product_units" && status === "completed_with_warnings";
}

// Product snapshot application is available through the tenant-scoped, idempotent
// and audited catalog upsert. The UI remains gated by this single switch.
export const PRODUCT_SNAPSHOT_APPLICATION_ENABLED = true;

export const PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE =
  "اعتماد الأصناف غير متاح في بيئة التشغيل الحالية؛ لم تبدأ أي كتابة. تحقق من نشر عقد الاستيراد المعتمد قبل إعادة المحاولة.";

export function isOnyxSnapshotApplicationEnabled(
  kind: OnyxStagedSnapshotKind,
): boolean {
  return kind !== "products" || PRODUCT_SNAPSHOT_APPLICATION_ENABLED;
}

export function getOnyxSnapshotApplicationBlockedMessage(
  kind: OnyxStagedSnapshotKind,
): string | null {
  return kind === "products" && !PRODUCT_SNAPSHOT_APPLICATION_ENABLED
    ? PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE
    : null;
}
