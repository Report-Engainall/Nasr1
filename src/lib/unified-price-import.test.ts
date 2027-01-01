import { describe, expect, it } from "vitest";
import type { ProductPriceGridRow } from "@/lib/api";
import { prepareUnifiedPriceImport, buildUnifiedPriceImportTemplateCsv, suggestUnifiedPriceImportMapping } from "@/lib/unified-price-import";

const product: ProductPriceGridRow = {
  id: "b3c97302-9f92-47e2-8b37-bc601c13c246",
  item_code: "000041",
  name: "طحين فاخر",
  unit: "كيس",
  is_active: true,
  category_id: null,
  category_name: null,
  base_price: 125.5,
  price_wholesale_of_wholesale: 118.25,
  price_wholesale: 121,
  price_retail: 130,
  quantity_on_hand_total: null,
  quantity_reserved_total: null,
  quantity_available_total: null,
  reorder_point_total: null,
  inventory_warehouse_count: 0,
};

describe("unified product pricing import", () => {
  it("maps the three Arabic price tiers by exact product code and preserves the internal base price", () => {
    const rows = prepareUnifiedPriceImport([
      ["كود الصنف", "جملة الجملة", "الجملة", "التجزئة"],
      ["000041", "119.5", "122", "131.25"],
    ], [product]);

    expect(rows).toHaveLength(1);
    expect(rows[0].itemCode).toBe("000041");
    expect(rows[0].before.base_price).toBe(125.5);
    expect(rows[0].after).toEqual({
      base_price: 125.5,
      price_wholesale_of_wholesale: 119.5,
      price_wholesale: 122,
      price_retail: 131.25,
    });
    expect(rows[0].command.expectedPriceWholesale).toBe(121);
    expect(rows[0].command.basePrice).toBe(125.5);
  });

  it("accepts an explicit optional base price without requiring it in the normal three-tier template", () => {
    const rows = prepareUnifiedPriceImport([
      ["item_code", "base_price", "price_wholesale_of_wholesale", "price_wholesale", "price_retail"],
      ["000041", "126", "119", "122", "132"],
    ], [product]);
    expect(rows[0].after.base_price).toBe(126);
  });

  it("normalizes Arabic-Indic digits and Arabic decimal separator", () => {
    const rows = prepareUnifiedPriceImport([
      ["item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail"],
      ["000041", "١١٩٫٥", "١٢٢", "١٣١٫٢٥"],
    ], [product]);
    expect(rows[0].after.price_retail).toBe(131.25);
  });

  it("rejects a missing tier and does not infer a tier from a generic sale price", () => {
    expect(() => prepareUnifiedPriceImport([
      ["item_code", "سعر البيع"],
      ["000041", "125"],
    ], [product])).toThrow(/أعمدة شرائح الأسعار الثلاث/);
  });

  it("rejects blank/invalid prices instead of replacing them with zero or preserving silently", () => {
    expect(() => prepareUnifiedPriceImport([
      ["item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail"],
      ["000041", "119", "", "131"],
    ], [product])).toThrow(/لا تُحوّل الخلية الفارغة إلى صفر/);
  });

  it("rejects duplicate and unknown product codes before any write", () => {
    const headers = ["item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail"];
    expect(() => prepareUnifiedPriceImport([
      headers, ["000041", "119", "122", "131"], ["000041", "120", "123", "132"],
    ], [product])).toThrow(/مكرر داخل الملف/);
    expect(() => prepareUnifiedPriceImport([
      headers, ["999999", "119", "122", "131"],
    ], [product])).toThrow(/غير موجودة في كتالوج المؤسسة/);
  });

  it("does not create a write for a row whose values already match the current grid", () => {
    expect(() => prepareUnifiedPriceImport([
      ["item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail"],
      ["000041", "118.25", "121", "130"],
    ], [product])).toThrow(/لم توجد تغييرات سعرية فعلية/);
  });

  it("allows the operator to map differently named source columns manually", () => {
    const headers = ["SKU", "Tier A", "Tier B", "Tier C", "ملاحظة"];
    const mapping = ["item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail", ""];
    const rows = prepareUnifiedPriceImport([
      headers,
      ["000041", "119", "122", "131", "keep"],
    ], [product], mapping);
    expect(rows[0].after).toEqual({
      base_price: 125.5,
      price_wholesale_of_wholesale: 119,
      price_wholesale: 122,
      price_retail: 131,
    });
  });

  it("suggests recognized Arabic and English headers but leaves ambiguous columns ignored", () => {
    expect(suggestUnifiedPriceImportMapping([
      "كود الصنف", "جملة الجملة", "الجملة", "التجزئة", "سعر البيع",
    ])).toEqual([
      "item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail", "",
    ]);
  });

  it("uses the learned organization synonym dictionary when suggesting price columns", () => {
    const learned = {
      "Tier A": "price_wholesale_of_wholesale",
      "Wholesale level two": "price_wholesale",
      "Retail level three": "price_retail",
    };
    expect(suggestUnifiedPriceImportMapping([
      "SKU", "Tier A", "Wholesale level two", "Retail level three",
    ], learned)).toEqual([
      "item_code", "price_wholesale_of_wholesale", "price_wholesale", "price_retail",
    ]);
  });

  it("rejects duplicate manual column targets", () => {
    expect(() => prepareUnifiedPriceImport([
      ["code", "tier 1", "tier 2", "tier 3"],
      ["000041", "119", "122", "131"],
    ], [product], ["item_code", "price_wholesale", "price_wholesale", "price_retail"]))
      .toThrow(/تم ربط أكثر من عمود بالحقل/);
  });

  it("provides one template for the three commercial tiers", () => {
    expect(buildUnifiedPriceImportTemplateCsv()).toBe(
      "\uFEFFitem_code,price_wholesale_of_wholesale,price_wholesale,price_retail\r\n",
    );
  });
});
