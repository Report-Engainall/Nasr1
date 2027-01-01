import type { ProductPriceGridChange, ProductPriceGridRow } from "@/lib/api";
import { parsePriceGridInput } from "@/lib/price-grid-money";
import { DEFAULT_SYNONYMS, normalizeHeader } from "@/lib/unified-import";

export type UnifiedPriceImportPreviewRow = {
  id: string;
  itemCode: string;
  name: string;
  before: {
    base_price: number;
    price_wholesale_of_wholesale: number;
    price_wholesale: number;
    price_retail: number;
  };
  after: {
    base_price: number;
    price_wholesale_of_wholesale: number;
    price_wholesale: number;
    price_retail: number;
  };
  command: ProductPriceGridChange;
};

const REQUIRED_PRICE_FIELDS = [
  "price_wholesale_of_wholesale",
  "price_wholesale",
  "price_retail",
] as const;
const ALLOWED_PRICE_FIELDS = new Set<string>([
  "item_code",
  "base_price",
  ...REQUIRED_PRICE_FIELDS,
]);

export const UNIFIED_PRICE_IMPORT_FIELD_OPTIONS = [
  { value: "item_code", label: "كود الصنف" },
  { value: "price_wholesale_of_wholesale", label: "جملة الجملة" },
  { value: "price_wholesale", label: "الجملة" },
  { value: "price_retail", label: "التجزئة" },
  { value: "base_price", label: "السعر الأساسي الداخلي (اختياري)" },
] as const;

/** Suggest only recognized, unambiguous import fields; all other columns stay ignored. */
export function suggestUnifiedPriceImportMapping(
  headers: readonly string[],
  synonyms: Record<string, string> = DEFAULT_SYNONYMS,
): string[] {
  const activeSynonyms = synonyms === DEFAULT_SYNONYMS
    ? DEFAULT_SYNONYMS
    : { ...DEFAULT_SYNONYMS, ...synonyms };
  return headers.map((header) => {
    const field = normalizeHeader(String(header ?? "").trim(), activeSynonyms);
    return ALLOWED_PRICE_FIELDS.has(field) ? field : "";
  });
}

function normalizePriceAmount(value: string): number | null {
  const normalized = value.trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\u066b\u066c]/g, (separator) => separator === "\u066b" ? "." : "");
  return parsePriceGridInput(normalized);
}

function sourcePrice(
  row: string[],
  index: number | undefined,
  rowNumber: number,
  fieldLabel: string,
): number | undefined {
  if (index === undefined) return undefined;
  const raw = String(row[index] ?? "").trim();
  const value = normalizePriceAmount(raw);
  if (value === null) {
    throw new Error(
      "قيمة غير صالحة في الصف " + rowNumber + "، الحقل «" + fieldLabel +
      "». أدخل رقمًا غير سالب حتى منزلتين عشريتين؛ لا تُحوّل الخلية الفارغة إلى صفر.",
    );
  }
  return value;
}

/**
 * Price-only imports are updates to existing products, never product creation.
 * The three commercial tiers are mandatory; the internal base price is optional
 * and is preserved unless its own column is explicitly present.
 */
export function prepareUnifiedPriceImport(
  inputRecords: readonly (readonly string[])[],
  currentRows: readonly ProductPriceGridRow[],
  columnMapping?: readonly string[],
): UnifiedPriceImportPreviewRow[] {
  const records = inputRecords
    .map((record) => [...record])
    .filter((record) => record.some((cell) => String(cell ?? "").trim() !== ""));
  if (records.length < 2) throw new Error("ملف الأسعار فارغ أو لا يحتوي على صفوف بيانات.");

  const headers = records[0].map((header) => String(header ?? "").trim());
  const mapping = columnMapping
    ? [...columnMapping]
    : suggestUnifiedPriceImportMapping(headers);
  if (mapping.length !== headers.length) {
    throw new Error("عدد تعيينات الأعمدة لا يطابق عدد عناوين الملف.");
  }
  const indexes = new Map<string, number>();
  for (const [index, field] of mapping.entries()) {
    if (!field) continue;
    if (!ALLOWED_PRICE_FIELDS.has(field)) {
      throw new Error("حقل ربط غير مسموح لقائمة الأسعار: " + field + ".");
    }
    if (indexes.has(field)) {
      throw new Error("تم ربط أكثر من عمود بالحقل «" + field + "». احتفظ بعمود واحد لكل سعر.");
    }
    indexes.set(field, index);
  }

  if (!indexes.has("item_code")) {
    throw new Error("عمود كود الصنف مطلوب. المطابقة تتم بالكود الحالي فقط، ولا تُستخدم مطابقة الاسم التخمنية.");
  }
  const missingTiers = REQUIRED_PRICE_FIELDS.filter((field) => !indexes.has(field));
  if (missingTiers.length) {
    throw new Error("أعمدة شرائح الأسعار الثلاث مطلوبة: جملة الجملة، الجملة، والتجزئة.");
  }

  const dataRows = records.slice(1);
  if (dataRows.length > 200) {
    throw new Error("حد الدفعة الواحدة 200 صنف لحفظ الأسعار ذريًا؛ قسّم الملف إلى دفعات أصغر.");
  }

  const productsByCode = new Map<string, ProductPriceGridRow>();
  for (const product of currentRows) {
    const code = product.item_code.trim();
    if (!code) continue;
    if (productsByCode.has(code)) {
      throw new Error("يوجد أكثر من صنف بنفس كود المطابقة «" + code + "». أوقفنا الاستيراد لتجنب تحديث صنف خاطئ.");
    }
    productsByCode.set(code, product);
  }

  const seenCodes = new Set<string>();
  const unknownCodes: string[] = [];
  const result: UnifiedPriceImportPreviewRow[] = [];

  for (const [offset, row] of dataRows.entries()) {
    const rowNumber = offset + 2;
    if (row.length !== headers.length) {
      throw new Error("عدد خلايا الصف " + rowNumber + " لا يطابق عدد أعمدة العناوين.");
    }
    const code = String(row[indexes.get("item_code")!] ?? "").trim();
    if (!code) throw new Error("كود الصنف مفقود في الصف " + rowNumber + ".");
    if (seenCodes.has(code)) throw new Error("كود الصنف مكرر داخل الملف: " + code + ".");
    seenCodes.add(code);

    const product = productsByCode.get(code);
    if (!product) {
      unknownCodes.push(code);
      continue;
    }

    const before = {
      base_price: product.base_price,
      price_wholesale_of_wholesale: product.price_wholesale_of_wholesale,
      price_wholesale: product.price_wholesale,
      price_retail: product.price_retail,
    };
    const after = {
      base_price: sourcePrice(row, indexes.get("base_price"), rowNumber, "السعر الأساسي") ?? before.base_price,
      price_wholesale_of_wholesale: sourcePrice(
        row, indexes.get("price_wholesale_of_wholesale"), rowNumber, "جملة الجملة",
      )!,
      price_wholesale: sourcePrice(row, indexes.get("price_wholesale"), rowNumber, "الجملة")!,
      price_retail: sourcePrice(row, indexes.get("price_retail"), rowNumber, "التجزئة")!,
    };

    if (
      after.base_price === before.base_price &&
      after.price_wholesale_of_wholesale === before.price_wholesale_of_wholesale &&
      after.price_wholesale === before.price_wholesale &&
      after.price_retail === before.price_retail
    ) continue;

    result.push({
      id: product.id,
      itemCode: product.item_code,
      name: product.name,
      before,
      after,
      command: {
        id: product.id,
        expectedBasePrice: before.base_price,
        expectedPriceWholesaleOfWholesale: before.price_wholesale_of_wholesale,
        expectedPriceWholesale: before.price_wholesale,
        expectedPriceRetail: before.price_retail,
        basePrice: after.base_price,
        priceWholesaleOfWholesale: after.price_wholesale_of_wholesale,
        priceWholesale: after.price_wholesale,
        priceRetail: after.price_retail,
      },
    });
  }

  if (unknownCodes.length) {
    throw new Error(
      "توجد أكواد غير موجودة في كتالوج المؤسسة: " +
      unknownCodes.slice(0, 10).join("، ") +
      (unknownCodes.length > 10 ? "…" : "") +
      ". لم يُطبّق أي صف.",
    );
  }
  if (!result.length) {
    throw new Error("لم توجد تغييرات سعرية فعلية في الملف؛ الأسعار الحالية مطابقة للقيم المستوردة.");
  }
  return result;
}

export function buildUnifiedPriceImportTemplateCsv(): string {
  const headers = [
    "item_code",
    "price_wholesale_of_wholesale",
    "price_wholesale",
    "price_retail",
  ];
  return "\uFEFF" + headers.join(",") + "\r\n";
}
