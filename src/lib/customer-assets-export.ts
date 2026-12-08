export type CustomerAssetExportRow = {
  asset_name: string;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;
  status: "active" | "under_maintenance" | "under_repair" | "replaced" | "retired" | "lost" | "returned";
  purchase_date: string | null;
  purchase_evidence_note: string | null;
  source_order_id: string | null;
  source_invoice_id: string | null;
  warranty_reference: string | null;
  warranty_evidence_note: string | null;
  warranty_start_date: string | null;
  warranty_end_date: string | null;
  coverage_reference: string | null;
  coverage_start_date: string | null;
  coverage_end_date: string | null;
};

export type CustomerAssetExportOrder = { id: string; order_number: string };
export type CustomerAssetExportInvoice = { id: string; invoice_number: string };

const STATUS_LABELS: Record<CustomerAssetExportRow["status"], string> = {
  active: "يعمل",
  under_maintenance: "قيد الصيانة",
  under_repair: "قيد الإصلاح",
  replaced: "مستبدل",
  retired: "خارج الخدمة",
  lost: "مفقود",
  returned: "مُعاد",
};

function cell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  const formulaCandidate = raw.replace(/^[\s\u200B\uFEFF]+/u, "");
  const safe = /^[=+\-@\t\r]/u.test(formulaCandidate) ? "'" + raw : raw;
  return '"' + safe.replace(/"/g, '""') + '"';
}

function purchaseEvidence(
  asset: CustomerAssetExportRow,
  ordersById: ReadonlyMap<string, string>,
  invoicesById: ReadonlyMap<string, string>,
): string {
  const references: string[] = [];
  if (asset.purchase_evidence_note?.trim()) references.push(asset.purchase_evidence_note.trim());
  if (asset.source_order_id) {
    const orderNumber = ordersById.get(asset.source_order_id);
    references.push(orderNumber ? "طلب " + orderNumber : "طلب مرتبط — الرقم غير متاح");
  }
  if (asset.source_invoice_id) {
    const invoiceNumber = invoicesById.get(asset.source_invoice_id);
    references.push(invoiceNumber ? "فاتورة " + invoiceNumber : "فاتورة مرتبطة — الرقم غير متاح");
  }
  return references.join(" · ");
}

/**
 * Exports the customer-visible asset projection only. Internal order, invoice,
 * customer and asset identifiers never cross into the CSV.
 */
export function buildCustomerAssetsCsv(
  assets: readonly CustomerAssetExportRow[],
  orders: readonly CustomerAssetExportOrder[],
  invoices: readonly CustomerAssetExportInvoice[],
): string {
  const ordersById = new Map(orders.map((order) => [order.id, order.order_number]));
  const invoicesById = new Map(invoices.map((invoice) => [invoice.id, invoice.invoice_number]));
  const rows: string[][] = [[
    "الأصل",
    "الشركة المصنعة",
    "الموديل",
    "الرقم التسلسلي",
    "الحالة",
    "تاريخ الشراء",
    "دليل الشراء",
    "مرجع الضمان",
    "دليل الضمان",
    "بداية الضمان",
    "نهاية الضمان",
    "مرجع التغطية",
    "بداية التغطية",
    "نهاية التغطية",
  ]];

  for (const asset of assets) {
    rows.push([
      asset.asset_name,
      asset.manufacturer ?? "",
      asset.model ?? "",
      asset.serial_number ?? "",
      STATUS_LABELS[asset.status],
      asset.purchase_date ?? "",
      purchaseEvidence(asset, ordersById, invoicesById),
      asset.warranty_reference ?? "",
      asset.warranty_evidence_note ?? "",
      asset.warranty_start_date ?? "",
      asset.warranty_end_date ?? "",
      asset.coverage_reference ?? "",
      asset.coverage_start_date ?? "",
      asset.coverage_end_date ?? "",
    ]);
  }

  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
