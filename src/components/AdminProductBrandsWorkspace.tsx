import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Archive, Check, Edit3, Plus, RefreshCw, Search, Tags, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import {
  fetchAdminProductBrands,
  saveAdminProductBrand,
  setAdminProductBrandActive,
  type AdminProductBrand,
} from "@/lib/admin-product-brands";

type Props = {
  onNotice?: (message: string) => void;
};

export function AdminProductBrandsWorkspace({ onNotice }: Props) {
  const { user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => role === "admin" || role === "manager"));
  const [brands, setBrands] = useState<AdminProductBrand[]>([]);
  const currentIdentityKey = JSON.stringify({
    userId: user?.id ?? null,
    profileId: user?.profileId ?? null,
    roles: [...(user?.roles ?? [])].sort(),
  });
  const identityKeyRef = useRef(currentIdentityKey);
  identityKeyRef.current = currentIdentityKey;
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyBrandId, setBusyBrandId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [editing, setEditing] = useState<AdminProductBrand | null>(null);
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");

  async function loadBrands(showRefresh = false) {
    if (!canManage) return;
    const requestedIdentity = currentIdentityKey;
    setError("");
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const rows = await fetchAdminProductBrands();
      if (identityKeyRef.current === requestedIdentity) setBrands(rows);
    } catch (cause) {
      if (identityKeyRef.current === requestedIdentity) {
        setError(cause instanceof Error ? cause.message : "تعذر تحميل العلامات التجارية.");
      }
    } finally {
      if (identityKeyRef.current === requestedIdentity) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }

  useEffect(() => {
    setBrands([]);
    setError("");
    setNotice("");
    setQuery("");
    setStatusFilter("all");
    if (!canManage) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    void loadBrands();
    // Requests are guarded by the identity key before state is committed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canManage, currentIdentityKey]);

  const filteredBrands = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ar-YE");
    return brands.filter((brand) => {
      if (statusFilter === "active" && !brand.is_active) return false;
      if (statusFilter === "inactive" && brand.is_active) return false;
      if (!normalized) return true;
      return [brand.name, brand.name_en ?? ""]
        .some((value) => value.toLocaleLowerCase("ar-YE").includes(normalized));
    });
  }, [brands, query, statusFilter]);

  const activeCount = brands.filter((brand) => brand.is_active).length;
  const linkedProductCount = brands.reduce((total, brand) => total + brand.products_count, 0);

  function resetForm() {
    setEditing(null);
    setName("");
    setNameEn("");
    setError("");
  }

  function startEditing(brand: AdminProductBrand) {
    setEditing(brand);
    setName(brand.name);
    setNameEn(brand.name_en ?? "");
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage || saving) return;
    const cleanName = name.trim();
    const cleanNameEn = nameEn.trim();
    if (!cleanName || cleanName.length > 120 || cleanNameEn.length > 120) {
      setError("الاسم العربي مطلوب، ولا يتجاوز كل اسم 120 حرفًا.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await saveAdminProductBrand({
        id: editing?.id ?? null,
        name: cleanName,
        nameEn: cleanNameEn || null,
      });
      await loadBrands(true);
      resetForm();
      const message = editing
        ? "تم تحديث العلامة التجارية: " + saved.name
        : "تمت إضافة العلامة التجارية: " + saved.name;
      setNotice(message);
      onNotice?.(message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حفظ العلامة التجارية.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(brand: AdminProductBrand) {
    if (!canManage || busyBrandId || (brand.is_active && brand.products_count > 0)) return;
    setBusyBrandId(brand.id);
    setError("");
    setNotice("");
    try {
      const saved = await setAdminProductBrandActive(brand.id, !brand.is_active);
      await loadBrands(true);
      const message = saved.is_active
        ? "تم تفعيل العلامة التجارية: " + saved.name
        : "تم تعطيل العلامة التجارية: " + saved.name;
      setNotice(message);
      onNotice?.(message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تغيير حالة العلامة التجارية.");
    } finally {
      setBusyBrandId(null);
    }
  }

  if (!canManage) {
    return (
      <section dir="rtl" className="panel" role="alert">
        <h2>إدارة العلامات التجارية</h2>
        <p>هذه المساحة محصورة بمدير النظام أو المدير.</p>
      </section>
    );
  }

  return (
    <section dir="rtl" className="space-y-4" aria-labelledby="admin-product-brands-title">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="rounded-xl border p-3 text-primary" aria-hidden="true"><Tags size={22} /></span>
          <div className="min-w-0">
            <h1 id="admin-product-brands-title" className="text-xl font-bold">إدارة العلامات التجارية</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              سجل مركزي لعلامات المؤسسة وربطها بالمنتجات. لا تُنشأ علامة أو نسبة إلى منتج دون إدخال مؤكد.
            </p>
          </div>
        </div>
        <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          onClick={() => void loadBrands(true)} disabled={loading || refreshing}>
          <RefreshCw size={15} aria-hidden="true" className={refreshing ? "animate-spin" : ""} />
          تحديث القائمة
        </button>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <article className="rounded-xl border bg-background p-4">
          <span className="text-sm text-muted-foreground">إجمالي العلامات</span>
          <strong className="mt-1 block text-2xl tabular-nums">{brands.length.toLocaleString("ar-YE")}</strong>
        </article>
        <article className="rounded-xl border bg-background p-4">
          <span className="text-sm text-muted-foreground">العلامات النشطة</span>
          <strong className="mt-1 block text-2xl tabular-nums">{activeCount.toLocaleString("ar-YE")}</strong>
        </article>
        <article className="rounded-xl border bg-background p-4">
          <span className="text-sm text-muted-foreground">المنتجات المرتبطة</span>
          <strong className="mt-1 block text-2xl tabular-nums">{linkedProductCount.toLocaleString("ar-YE")}</strong>
        </article>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.7fr)]">
        <form onSubmit={(event) => void submit(event)} className="h-fit rounded-xl border bg-background p-4" aria-label="نموذج العلامة التجارية">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-bold">{editing ? "تعديل العلامة" : "إضافة علامة جديدة"}</h2>
            {editing ? (
              <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <X size={14} /> إلغاء التعديل
              </button>
            ) : <Plus size={17} aria-hidden="true" />}
          </div>
          <label className="mb-3 grid gap-1.5 text-sm font-semibold">
            اسم العلامة بالعربية
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120}
              required disabled={saving} className="min-h-10 rounded-lg border bg-background px-3" />
          </label>
          <label className="mb-4 grid gap-1.5 text-sm font-semibold">
            اسم العلامة بالإنجليزية
            <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} maxLength={120}
              dir="ltr" disabled={saving} className="min-h-10 rounded-lg border bg-background px-3 text-left" />
          </label>
          <p className="mb-4 text-xs leading-5 text-muted-foreground">
            الحفظ يضيف الاسم إلى سجل المؤسسة فقط. ربط العلامة بالمنتج يتم من محرر بيانات المنتج، وليس بالتخمين أو المطابقة الآلية.
          </p>
          <button type="submit" disabled={saving || !name.trim()}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {saving ? "جار الحفظ..." : editing ? "حفظ التعديل" : "إضافة العلامة"}
          </button>
        </form>

        <section className="min-w-0 rounded-xl border bg-background p-4" aria-label="قائمة العلامات التجارية">
          <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="relative">
              <span className="sr-only">البحث عن علامة تجارية</span>
              <Search size={16} aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم العلامة..."
                className="min-h-10 w-full rounded-lg border bg-background py-2 pr-9 pl-3 text-sm" />
            </label>
            <select aria-label="حالة العلامة" value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as "all" | "active" | "inactive")}
              className="min-h-10 rounded-lg border bg-background px-3 text-sm">
              <option value="all">كل الحالات</option>
              <option value="active">النشطة</option>
              <option value="inactive">المعطلة</option>
            </select>
          </div>

          {loading ? <p role="status" className="py-8 text-center text-sm text-muted-foreground">جار تحميل العلامات التجارية...</p> : null}
          {!loading && !error && filteredBrands.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <Tags size={26} className="mx-auto mb-2 text-muted-foreground" aria-hidden="true" />
              <p className="font-semibold">لا توجد علامات مطابقة</p>
              <p className="mt-1 text-sm text-muted-foreground">أضف علامة موثقة أو غيّر عبارة البحث.</p>
            </div>
          ) : null}
          {!loading && !error && filteredBrands.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="px-2 py-3 font-semibold">العلامة</th>
                    <th className="px-2 py-3 font-semibold">المنتجات</th>
                    <th className="px-2 py-3 font-semibold">الحالة</th>
                    <th className="px-2 py-3 font-semibold">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBrands.map((brand) => (
                    <tr key={brand.id} className="border-b last:border-0">
                      <td className="px-2 py-3">
                        <strong className="block">{brand.name}</strong>
                        {brand.name_en ? <span dir="ltr" className="mt-0.5 block text-xs text-muted-foreground">{brand.name_en}</span> : null}
                      </td>
                      <td className="px-2 py-3 tabular-nums">
                        <strong>{brand.products_count.toLocaleString("ar-YE")}</strong>
                        <small className="block text-xs text-muted-foreground">
                          نشط: {brand.active_products_count.toLocaleString("ar-YE")}
                        </small>
                      </td>
                      <td className="px-2 py-3">
                        <span className={brand.is_active ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800" : "rounded-full bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground"}>
                          {brand.is_active ? "نشطة" : "معطلة"}
                        </span>
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button type="button" onClick={() => startEditing(brand)} disabled={saving || Boolean(busyBrandId)}
                            className="inline-flex min-h-8 items-center gap-1 rounded-md border px-2 text-xs">
                            <Edit3 size={13} /> تعديل
                          </button>
                          <button type="button" onClick={() => void toggleActive(brand)}
                            disabled={saving || Boolean(busyBrandId) || (brand.is_active && brand.products_count > 0)}
                            title={brand.is_active && brand.products_count > 0 ? "انقل المنتجات إلى علامة أخرى أولًا." : undefined}
                            className="inline-flex min-h-8 items-center gap-1 rounded-md border px-2 text-xs disabled:opacity-40">
                            {busyBrandId === brand.id ? "جارٍ..." : brand.is_active ? <><Archive size={13} /> تعطيل</> : <><Check size={13} /> تفعيل</>}
                          </button>
                        </div>
                        {brand.is_active && brand.products_count > 0 ? (
                          <small className="mt-1 block text-xs text-muted-foreground">لا يمكن تعطيل علامة مرتبطة بمنتجات.</small>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      </div>

      {notice ? <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p> : null}
      {error && !loading ? (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
          {error}
          <button type="button" onClick={() => void loadBrands(true)} className="mr-3 underline">إعادة المحاولة</button>
        </div>
      ) : null}
      <p className="text-xs leading-5 text-muted-foreground">
        لا يوجد حذف نهائي للعلامات. لا تُعطّل العلامة ما دامت أي منتجات مرتبطة بها؛ هذا يحافظ على أسماء العلامات في سجل الكتالوج وسجل العرض.
      </p>
    </section>
  );
}
