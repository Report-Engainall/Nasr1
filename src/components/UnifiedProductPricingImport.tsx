import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { Check, Download, Eye, RefreshCw, ShieldCheck, SlidersHorizontal, Upload, X } from "lucide-react";
import { fetchAdminProductPriceGrid, fetchCentralSynonyms, saveCentralSynonym, saveProductPriceGrid } from "@/lib/api";
import { DEFAULT_SYNONYMS, parseXlsxFirstWorksheet } from "@/lib/unified-import";
import { parsePriceGridCsvRecords } from "@/lib/price-grid-csv";
import {
  buildUnifiedPriceImportTemplateCsv,
  prepareUnifiedPriceImport,
  suggestUnifiedPriceImportMapping,
  UNIFIED_PRICE_IMPORT_FIELD_OPTIONS,
  type UnifiedPriceImportPreviewRow,
} from "@/lib/unified-price-import";
import { useFetch } from "@/lib/useFetch";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function formatAmount(value: number): string {
  return value.toLocaleString("ar-YE", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function downloadTemplate(): void {
  const blob = new Blob([buildUnifiedPriceImportTemplateCsv()], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "aghbari-three-tier-prices.csv";
  anchor.hidden = true;
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}

/** Price-list imports update existing products through the atomic, role-authorized price-grid RPC. */
export function UnifiedProductPricingImport() {
  const { data: products, loading, error: loadError, refreshError, refetch } = useFetch(fetchAdminProductPriceGrid);
  const { data: storedSynonyms, refetch: refetchSynonyms } = useFetch(fetchCentralSynonyms);
  const learnedSynonyms = useMemo(() => {
    const result: Record<string, string> = { ...DEFAULT_SYNONYMS };
    const normalizeSource = (value: string) => value.trim().toLocaleLowerCase("ar").replace(/[ـ_-]+/g, " ").replace(/\s+/g, " ");
    for (const row of storedSynonyms ?? []) {
      if (row.profile_id) continue;
      const source = normalizeSource(String(row.source_header ?? ""));
      const target = String(row.canonical_field ?? "").trim();
      if (source && /^[a-z][a-z0-9_]{0,79}$/.test(target)) result[source] = target;
    }
    return result;
  }, [storedSynonyms]);
  const [preview, setPreview] = useState<UnifiedPriceImportPreviewRow[] | null>(null);
  const [sourceRecords, setSourceRecords] = useState<string[][] | null>(null);
  const [columnMapping, setColumnMapping] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [worksheetName, setWorksheetName] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [mappingNotice, setMappingNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file || busy || preview) return;

    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";
    const isXlsx = file.name.toLowerCase().endsWith(".xlsx") || file.type === XLSX_MIME;
    if (!isCsv && !isXlsx) {
      setFormError("اختر ملف CSV أو Excel بصيغة XLSX. ملفات XLS القديمة غير مدعومة.");
      return;
    }
    const maxBytes = isCsv ? 2_000_000 : 10_000_000;
    if (file.size > maxBytes) {
      setFormError(isCsv ? "حجم CSV يتجاوز الحد الآمن (2 ميجابايت)." : "حجم XLSX يتجاوز الحد الآمن (10 ميجابايت).");
      return;
    }
    if (loading || loadError || !products?.length) {
      setFormError("تعذر تحميل شبكة الأسعار المصرّح بها. حدّث البيانات قبل اختيار الملف.");
      return;
    }

    setBusy(true);
    setFormError("");
    setSuccessMessage("");
    setMappingNotice("");
    setSourceRecords(null);
    setColumnMapping([]);
    setPreview(null);
    setFileName(file.name);
    setWorksheetName("");
    try {
      let records: string[][];
      if (isCsv) {
        records = parsePriceGridCsvRecords(await file.text());
      } else {
        records = [];
        const result = await parseXlsxFirstWorksheet(
          file,
          (values) => {
            if (records.length >= 201) throw new Error("حد الدفعة الواحدة 200 صنف. قسّم ورقة الأسعار إلى دفعات أصغر.");
            records.push(values);
          },
          { preferredWorksheetNames: ["Prices", "الأسعار", "التسعير"] },
        );
        setWorksheetName(result.worksheetName ?? "");
      }
      if (records.length > 201) {
        throw new Error("حد الدفعة الواحدة 200 صنف. قسّم ملف الأسعار إلى دفعات أصغر.");
      }
      if (!records.length || !records[0]?.length) {
        throw new Error("لم نعثر على صف عناوين في ملف الأسعار.");
      }
      setSourceRecords(records);
      setColumnMapping(suggestUnifiedPriceImportMapping(records[0], learnedSynonyms));
    } catch (cause) {
      setSourceRecords(null);
      setColumnMapping([]);
      setFormError(cause instanceof Error ? cause.message : "تعذر تحليل ملف الأسعار.");
    } finally {
      setBusy(false);
    }
  }

  async function previewPrices() {
    if (!sourceRecords || busy || !products?.length) return;
    setFormError("");
    try {
      const prepared = prepareUnifiedPriceImport(sourceRecords, products, columnMapping);
      setPreview(prepared);

      const defaultMapping = suggestUnifiedPriceImportMapping(sourceRecords[0], DEFAULT_SYNONYMS);
      const learnedPairs = sourceRecords[0]
        .map((sourceHeader, index) => ({
          sourceHeader: String(sourceHeader ?? "").trim(),
          canonicalField: columnMapping[index] ?? "",
          defaultField: defaultMapping[index] ?? "",
        }))
        .filter((item) => item.sourceHeader && item.canonicalField && item.canonicalField !== item.defaultField);
      if (learnedPairs.length) {
        try {
          await Promise.all(learnedPairs.map((item) => saveCentralSynonym({
            sourceHeader: item.sourceHeader,
            canonicalField: item.canonicalField,
            profileId: null,
            locale: /^[\x00-\x7f]+$/.test(item.sourceHeader) ? "en" : "ar",
          })));
          await refetchSynonyms();
          setMappingNotice("حُفظت تعيينات الأعمدة المعتمدة في قاموس مرادفات المؤسسة؛ سيقترحها النظام تلقائيًا في الملفات القادمة.");
        } catch {
          setMappingNotice("اكتملت معاينة هذا الملف، لكن تعذر حفظ بعض تعيينات الأعمدة للاستخدام التلقائي لاحقًا. سيظل الربط الحالي صالحًا لهذا الملف.");
        }
      }
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "تعذر بناء معاينة الأسعار.");
    }
  }

  async function applyPreview() {
    if (!preview?.length || busy) return;
    setBusy(true);
    setFormError("");
    setSuccessMessage("");
    try {
      const saved = await saveProductPriceGrid(preview.map((line) => line.command));
      setPreview(null);
      setSourceRecords(null);
      setColumnMapping([]);
      setFileName("");
      setWorksheetName("");
      let refreshNote = "";
      try {
        await refetch();
      } catch {
        refreshNote = " تعذر تحديث القائمة تلقائيًا؛ أعد تحميلها قبل تعديل آخر.";
      }
      setSuccessMessage("أكد الخادم حفظ أسعار " + saved + " صنفًا ذريًا، وسجّل التغييرات في سجل التدقيق." + refreshNote);
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "تعذر اعتماد الأسعار. لم نعلن نجاح الحفظ.");
    } finally {
      setBusy(false);
    }
  }

  function clearPreview() {
    if (busy) return;
    setPreview(null);
    setSourceRecords(null);
    setColumnMapping([]);
    setFileName("");
    setWorksheetName("");
    setFormError("");
    setSuccessMessage("");
    setMappingNotice("");
  }

  return (
    <section className="panel" aria-labelledby="unified-price-import-title">
      <div className="panel-head">
        <div>
          <h2 id="unified-price-import-title" className="flex items-center gap-2">
            <ShieldCheck size={18} /> استيراد قوائم الأسعار — الشرائح الثلاث
          </h2>
          <p>
            استيراد الأسعار من داخل مركز البيانات الموحد. يحدّث أصنافًا موجودة فقط بكود الصنف؛
            لا ينشئ أصنافًا ولا يغيّر المخزون.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/admin/pricing"
            className="btn outline"
            aria-label="فتح مركز قواعد التسعير الذكي"
          >
            <SlidersHorizontal size={15} /> قواعد التسعير الذكي
          </a>
          <button type="button" className="btn outline" onClick={() => void refetch()} disabled={loading || busy}>
            <RefreshCw size={15} /> تحديث الأصناف
          </button>
        </div>
      </div>

      <div className="privacy-note">
        <ShieldCheck size={17} />
        <span>
          الأعمدة المطلوبة: كود الصنف، جملة الجملة، الجملة، التجزئة. السعر الأساسي الداخلي اختياري؛
          عند غيابه يحتفظ النظام بالقيمة الحالية. إذا أُدرج عمود في الملف فلا تقبل خلاياه الفارغة؛ لن تتحول إلى صفر.
          الحفظ يتم دفعة ذرية مع فحص التغييرات المتزامنة وصلاحية المدير أو مدير المؤسسة وسجل التدقيق. حد الدفعة 200 صنف.
          الأسعار تُحفظ كما وردت في الملف؛ لا تُخترع نسب أو هوامش افتراضية. لإعداد قواعد النسبة وهامش الربح والسعر الثابت والإضافة/الخصم حسب الشريحة والكمية، افتح مركز التسعير الذكي؛ احتساب سعر العميل يظل خادميًا.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          className="sr-only"
          type="file"
          accept=".csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(event) => void handleFile(event)}
          disabled={loading || busy || Boolean(preview)}
          aria-label="اختر ملف أسعار CSV أو XLSX"
        />
        {!preview ? (
          <>
            <button
              type="button"
              className="btn primary"
              onClick={() => inputRef.current?.click()}
              disabled={loading || busy || Boolean(loadError) || !products?.length}
            >
              <Upload size={15} /> {busy ? "جارٍ قراءة الملف..." : sourceRecords ? "استبدال ملف الأسعار" : "اختيار ملف الأسعار"}
            </button>
            {sourceRecords && (
              <button type="button" className="btn outline" onClick={previewPrices} disabled={busy}>
                <Eye size={15} /> معاينة ومراجعة الربط
              </button>
            )}
          </>
        ) : (
          <>
            <button type="button" className="btn outline" onClick={clearPreview} disabled={busy}>
              <X size={15} /> إلغاء المعاينة
            </button>
            <button type="button" className="btn primary" onClick={() => void applyPreview()} disabled={busy}>
              <Check size={15} /> {busy ? "جارٍ الاعتماد..." : "اعتماد وحفظ الأسعار"}
            </button>
          </>
        )}
        <button type="button" className="btn outline" onClick={downloadTemplate} disabled={busy}>
          <Download size={15} /> تنزيل قالب الشرائح الثلاث
        </button>
        <span className="text-xs text-muted-foreground" role="status">
          {loading ? "جارٍ تحميل كتالوج المؤسسة..." : loadError ? "تعذر تحميل كتالوج الأسعار" : (products?.length ?? 0) + " صنف متاح للمطابقة"}
        </span>
      </div>

      {sourceRecords && !preview && (
        <div className="mt-4 space-y-3" aria-label="تعيين أعمدة ملف الأسعار">
          <div className="panel-head">
            <div>
              <h3>تعيين أعمدة الملف</h3>
              <p>{fileName}{worksheetName ? " • الورقة: " + worksheetName : ""} • {sourceRecords.length - 1} صفًا مقروءًا</p>
            </div>
            <span className="text-xs text-muted-foreground">راجع الربط الآلي أو عدّله يدويًا؛ تُحفظ التصحيحات المعتمدة لتُستخدم لاحقًا</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr><th className="p-2 text-right">عنوان المصدر</th><th className="p-2 text-right">الحقل في نصر 1</th><th className="p-2 text-right">عينة القيمة</th></tr></thead>
              <tbody>
                {sourceRecords[0].map((header, index) => (
                  <tr key={index} className="border-t">
                    <td className="p-2">{header || "عمود بلا عنوان"}</td>
                    <td className="p-2">
                      <select
                        value={columnMapping[index] ?? ""}
                        onChange={(event) => {
                          setColumnMapping((previous) => previous.map((field, column) => column === index ? event.target.value : field));
                          setFormError("");
                        }}
                        disabled={busy}
                        aria-label={"تعيين العمود " + (index + 1)}
                      >
                        <option value="">تجاهل هذا العمود</option>
                        {UNIFIED_PRICE_IMPORT_FIELD_OPTIONS.map((field) => (
                          <option key={field.value} value={field.value}>{field.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">{sourceRecords[1]?.[index] ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            يجب تعيين كود الصنف والشرائح الثلاث. يمكن تجاهل الأعمدة الزائدة؛ لا يُسمح بربط عمودين بالحقل نفسه. في XLSX تُقرأ ورقة Prices أو الأسعار أو التسعير، أو الورقة الأولى عند غيابها؛ لا تُعتمد بقية الأوراق ضمن دفعة الأسعار.
          </p>
        </div>
      )}

      {loadError && <div className="form-error" role="alert">تعذر تحميل شبكة الأسعار: {String(loadError)}</div>}
      {refreshError && <div className="form-error" role="alert">تعذر تحديث شبكة الأسعار: {refreshError}</div>}
      {formError && <div className="form-error" role="alert">{formError}</div>}
      {mappingNotice && <div className="privacy-note" role="status"><ShieldCheck size={16} />{mappingNotice}</div>}
      {successMessage && <div className="privacy-note" role="status"><Check size={16} />{successMessage}</div>}

      {preview && (
        <div className="mt-4 space-y-3" aria-label="معاينة أسعار الأصناف قبل الاعتماد">
          <div className="panel-head">
            <div>
              <h3 className="flex items-center gap-2"><Eye size={16} /> معاينة قبل الحفظ</h3>
              <p>{fileName}{worksheetName ? " • الورقة: " + worksheetName : ""} • {preview.length} صنفًا ستتغير أسعاره</p>
            </div>
            <span className="text-xs text-muted-foreground">لم تُكتب أي بيانات بعد</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr>
                <th className="p-2 text-right">كود الصنف</th>
                <th className="p-2 text-right">الصنف</th>
                <th className="p-2">جملة الجملة</th>
                <th className="p-2">الجملة</th>
                <th className="p-2">التجزئة</th>
                <th className="p-2">السعر الأساسي</th>
              </tr></thead>
              <tbody>
                {preview.map((line) => (
                  <tr key={line.id} className="border-t">
                    <td className="p-2 font-mono">{line.itemCode}</td>
                    <td className="p-2">{line.name}</td>
                    <td className="p-2 text-center">{formatAmount(line.before.price_wholesale_of_wholesale)} ← <strong>{formatAmount(line.after.price_wholesale_of_wholesale)}</strong></td>
                    <td className="p-2 text-center">{formatAmount(line.before.price_wholesale)} ← <strong>{formatAmount(line.after.price_wholesale)}</strong></td>
                    <td className="p-2 text-center">{formatAmount(line.before.price_retail)} ← <strong>{formatAmount(line.after.price_retail)}</strong></td>
                    <td className="p-2 text-center">
                      {line.before.base_price === line.after.base_price
                        ? formatAmount(line.after.base_price)
                        : <>{formatAmount(line.before.base_price)} ← <strong>{formatAmount(line.after.base_price)}</strong></>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground">
            راجع القيم قبل الاعتماد. سيحفظ الخادم الدفعة كاملة أو يرفضها بالكامل عند تغير سعر بالتزامن أو فقدان صلاحية؛ لا يوجد حفظ جزئي.
          </p>
        </div>
      )}
    </section>
  );
}
