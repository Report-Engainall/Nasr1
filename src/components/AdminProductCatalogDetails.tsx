import type { CSSProperties } from "react";

export type AdminProductCatalogDetailsProps = {
  itemCode: string;
  sku: string | null;
  barcode: string | null;
  categoryName: string;
  description: string | null;
  featured: boolean;
  sortOrder: number;
};

const detailsGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "4px 12px",
  margin: "6px 0 0",
  maxWidth: 340,
  fontSize: 12,
};

const detailItem: CSSProperties = { minWidth: 0 };
const detailLabel: CSSProperties = { color: "var(--muted-foreground, #64748b)" };
const detailValue: CSSProperties = { margin: 0, overflowWrap: "anywhere" };

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div style={detailItem}>
      <dt style={detailLabel}>{label}</dt>
      <dd style={detailValue}>{value}</dd>
    </div>
  );
}

/** Secondary catalogue identifiers stay searchable but are collapsed in the default admin list. */
export function AdminProductCatalogDetails({
  itemCode,
  sku,
  barcode,
  categoryName,
  description,
  featured,
  sortOrder,
}: AdminProductCatalogDetailsProps) {
  return (
    <details style={{ marginTop: 4 }}>
      <summary
        style={{
          cursor: "pointer",
          width: "fit-content",
          color: "var(--muted-foreground, #64748b)",
          fontSize: 12,
        }}
      >
        تفاصيل الصنف
      </summary>
      <dl style={detailsGrid} aria-label="تفاصيل الصنف">
        <Detail label="الرمز" value={itemCode.trim() || "غير متاح"} />
        <Detail label="التصنيف" value={categoryName.trim() || "غير مصنف"} />
        {sku?.trim() ? <Detail label="SKU" value={sku.trim()} /> : null}
        {barcode?.trim() ? <Detail label="الباركود" value={barcode.trim()} /> : null}
        <Detail label="الظهور" value={`${featured ? "مميز" : "عادي"} · ترتيب ${sortOrder}`} />
        {description?.trim() ? (
          <div style={{ ...detailItem, gridColumn: "1 / -1" }}>
            <dt style={detailLabel}>الوصف</dt>
            <dd style={detailValue}>{description.trim()}</dd>
          </div>
        ) : null}
      </dl>
    </details>
  );
}
