export type OnyxStagedSnapshotKind = "products" | "customers" | "suppliers" | "inventory" | "product_units";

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

// Product application remains fail-closed until P2 supplies a server-authoritative
// tenant-scoped, idempotent and audited upsert that preserves unknown prices.
export const PRODUCT_SNAPSHOT_APPLICATION_ENABLED = false;

export const PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE =
  "حُفظت لقطة الأصناف وأصبحت متاحة للمعاينة، لكن تطبيقها إلى الكتالوج متوقف مؤقتًا. لن تُعدّل سجلات الأصناف حتى يتوفر مسار اعتماد آمن يحدّث كود الصنف الموجود ويحافظ على الأسعار غير المحددة دون تحويلها إلى صفر.";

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
