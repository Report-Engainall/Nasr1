import { supabase } from "@/lib/supabase";

export type AdminProductBrand = {
  id: string;
  name: string;
  name_en: string | null;
  is_active: boolean;
  products_count: number;
  active_products_count: number;
  created_at: string;
  updated_at: string;
};

export type SaveAdminProductBrandInput = {
  id: string | null;
  name: string;
  nameEn: string | null;
};

export type AdminProductBrandMutation = Pick<AdminProductBrand, "id" | "name" | "name_en" | "is_active">;

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function nonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error("تعذر قراءة بيانات العلامات التجارية: قيمة " + field + " غير صالحة.");
  }
  return value;
}

function readBrandMutation(value: unknown): AdminProductBrandMutation {
  const row = record(value);
  if (!row ||
      typeof row.id !== "string" || !row.id.trim() ||
      typeof row.name !== "string" || !row.name.trim() ||
      (row.name_en !== null && typeof row.name_en !== "string") ||
      typeof row.is_active !== "boolean") {
    throw new Error("لم يؤكد الخادم هوية العلامة التجارية وحالتها بعد الحفظ.");
  }
  return {
    id: row.id,
    name: row.name,
    name_en: typeof row.name_en === "string" ? row.name_en : null,
    is_active: row.is_active,
  };
}

function readBrand(value: unknown): AdminProductBrand {
  const row = record(value);
  if (!row ||
      typeof row.id !== "string" || !row.id.trim() ||
      typeof row.name !== "string" || !row.name.trim() ||
      (row.name_en !== null && typeof row.name_en !== "string") ||
      typeof row.is_active !== "boolean" ||
      typeof row.created_at !== "string" || !Number.isFinite(Date.parse(row.created_at)) ||
      typeof row.updated_at !== "string" || !Number.isFinite(Date.parse(row.updated_at))) {
    throw new Error("تعذر قراءة سجل علامة تجارية مكتمل من الخادم.");
  }
  return {
    id: row.id,
    name: row.name,
    name_en: typeof row.name_en === "string" ? row.name_en : null,
    is_active: row.is_active,
    products_count: nonNegativeInteger(row.products_count, "products_count"),
    active_products_count: nonNegativeInteger(row.active_products_count, "active_products_count"),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function adminProductBrandErrorMessage(error: unknown): string {
  const candidate = record(error);
  const code = typeof candidate?.code === "string" ? candidate.code : "";
  if (code === "23505") return "اسم العلامة موجود مسبقًا في مؤسستك.";
  if (code === "23514") return "لا يمكن تعطيل العلامة قبل إزالة ربطها بجميع المنتجات.";
  if (code === "42501") return "لا تملك صلاحية إدارة العلامات التجارية أو أن السجل غير متاح.";
  if (code === "22023") return "تحقق من الاسم العربي والإنجليزي؛ الحد الأقصى لكل اسم 120 حرفًا.";
  return "تعذر إتمام العملية مع الخادم. لم نعرض نجاحًا غير مؤكد.";
}

function throwRpcError(error: unknown): never {
  throw new Error(adminProductBrandErrorMessage(error));
}

export async function fetchAdminProductBrands(): Promise<AdminProductBrand[]> {
  const { data, error } = await supabase.rpc("list_admin_product_brands", {
    p_include_inactive: true,
  });
  if (error) throwRpcError(error);
  const result = record(data);
  if (!result || !Array.isArray(result.brands)) {
    throw new Error("أعاد الخادم قائمة علامات تجارية غير مكتملة.");
  }
  return result.brands.map(readBrand);
}

export async function saveAdminProductBrand(input: SaveAdminProductBrandInput): Promise<AdminProductBrandMutation> {
  const { data, error } = await supabase.rpc("save_admin_product_brand", {
    p_brand_id: input.id,
    p_name: input.name,
    p_name_en: input.nameEn,
  });
  if (error) throwRpcError(error);
  const result = record(data);
  if (!result) throw new Error("لم يؤكد الخادم حفظ العلامة التجارية.");
  return readBrandMutation(result.brand);
}

export async function setAdminProductBrandActive(
  brandId: string,
  isActive: boolean,
): Promise<AdminProductBrandMutation> {
  const { data, error } = await supabase.rpc("set_admin_product_brand_active", {
    p_brand_id: brandId,
    p_is_active: isActive,
  });
  if (error) throwRpcError(error);
  const result = record(data);
  if (!result) throw new Error("لم يؤكد الخادم تغيير حالة العلامة التجارية.");
  return readBrandMutation(result.brand);
}
