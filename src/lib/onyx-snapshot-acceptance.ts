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

// The application RPC update is merged, but the connected production database still
// exposes the legacy products/customers constraint. Keep the UI fail-closed until the
// matching migration has been deployed to that database.
export const PRODUCT_SNAPSHOT_APPLICATION_ENABLED = false;

// Supplier RPC/profile migration is prepared in PR #721 but is not present in the
// connected database yet. Discovery, mapping and downloadable templates remain visible.
export const SUPPLIER_SNAPSHOT_APPLICATION_ENABLED = false;

export const SUPPLIER_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE =
  "تم تجهيز مطابقة الموردين والقالب في التطبيق، لكن قاعدة البيانات المتصلة لا تحتوي بعد دالة ملف الموردين أو قيد اعتماد الموردين. لن يبدأ الاستيراد أو تُكتب سجلات حتى يُنشر ترحيل الموردين على قاعدة البيانات.";

export const PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE =
  "حُفظت لقطة الأصناف وأصبحت متاحة للمعاينة، لكن تطبيقها إلى الكتالوج متوقف مؤقتًا. لن تُعدّل سجلات الأصناف حتى يتوفر مسار اعتماد آمن يحدّث كود الصنف الموجود ويحافظ على الأسعار غير المحددة دون تحويلها إلى صفر.";

export function isOnyxSnapshotApplicationEnabled(
  kind: OnyxStagedSnapshotKind,
): boolean {
  if (kind === "products") return PRODUCT_SNAPSHOT_APPLICATION_ENABLED;
  if (kind === "suppliers") return SUPPLIER_SNAPSHOT_APPLICATION_ENABLED;
  return true;
}

export function getOnyxSnapshotApplicationBlockedMessage(
  kind: OnyxStagedSnapshotKind,
): string | null {
  if (kind === "products" && !PRODUCT_SNAPSHOT_APPLICATION_ENABLED) {
    return PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE;
  }
  if (kind === "suppliers" && !SUPPLIER_SNAPSHOT_APPLICATION_ENABLED) {
    return SUPPLIER_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE;
  }
  return null;
}
