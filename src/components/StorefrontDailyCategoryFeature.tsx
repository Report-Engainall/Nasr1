import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ProductPlaceholderArtwork, resolveProductPlaceholderVariant } from "@/components/ProductPlaceholderArtwork";
import type { StorefrontCategoryGroup } from "@/lib/storefront-category-groups";
import { normalizeStorefrontArtworkKey } from "@/lib/storefront-artwork";
import { storefrontCategorySlug } from "@/lib/storefront-slugs";

export function StorefrontDailyCategoryFeature({
  group,
  counts,
}: {
  group: StorefrontCategoryGroup;
  counts: Readonly<Record<string, number>>;
}) {
  const branchCount = group.children.reduce((total, child) => total + (counts[child.id] ?? 0), 0);
  const totalCount = (counts[group.category.id] ?? 0) + branchCount;

  return (
    <section
      aria-labelledby="storefront-daily-category-title"
      aria-label="تصنيف اليوم"
      data-testid="storefront-daily-category"
      dir="rtl"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "center",
        gap: 14,
        marginBottom: 20,
        padding: "15px 17px",
        border: "1px solid #d9e9df",
        borderRadius: 16,
        background: "linear-gradient(115deg, #f1f9f4 0%, #ffffff 78%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <div style={{ width: 76, height: 64, flex: "0 0 auto", overflow: "hidden", borderRadius: 10 }}>
          <ProductPlaceholderArtwork
            productName={group.category.name}
            variantOverride={normalizeStorefrontArtworkKey(
              group.category.icon,
              resolveProductPlaceholderVariant({ productName: group.category.name }),
            )}
            compact
            caption="تصنيف"
            accessibleLabel={"رسم توضيحي للتصنيف " + group.category.name}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#287451", fontSize: 11, fontWeight: 900 }}>
            <Sparkles size={14} aria-hidden="true" />
            ترشيح اليوم
          </span>
          <h2 id="storefront-daily-category-title" style={{ margin: "3px 0", color: "#173b39", fontSize: 19 }}>
            {group.category.name}
          </h2>
          <p style={{ margin: 0, color: "#64777b", fontSize: 12 }}>
            {totalCount.toLocaleString("ar-YE")} صنف في التصنيف وفروعه
          </p>
        </div>
      </div>
      <Link
        to={("/category/" + storefrontCategorySlug(group.category)) as never}
        aria-label={"تصفح تصنيف اليوم: " + group.category.name}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          padding: "10px 13px",
          borderRadius: 10,
          background: "#0d7566",
          color: "#fff",
          textDecoration: "none",
          fontSize: 12,
          fontWeight: 900,
          whiteSpace: "nowrap",
        }}
      >
        تصفح التصنيف <ArrowLeft size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}
