export type StorefrontCatalogReturnSearch = {
  q?: string;
  category?: string;
  available?: "1";
  brand?: string;
  unit?: string;
  priced?: "1";
};

export type StorefrontReturnTarget =
  | { pathname: "/"; search?: never }
  | { pathname: "/store"; search?: never }
  | { pathname: "/products"; search: { q?: string } }
  | { pathname: "/catalog"; search: StorefrontCatalogReturnSearch };

export type StorefrontReturnFilters = {
  query?: string | null;
  categoryId?: string | null;
  availableOnly?: boolean;
  brandId?: string | null;
  unit?: string | null;
  priceDisplayableOnly?: boolean;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RETURN_ORIGIN = "https://storefront-return.invalid";
const MAX_SEARCH_LENGTH = 120;
const CONTROL_CHARACTERS = /[\\u0000-\\u001f\\u007f]/;

function singleParameter(params: URLSearchParams, key: string): string | null {
  const values = params.getAll(key);
  return values.length === 1 ? values[0] : null;
}

function safeText(value: string | null, maximum: number): string | undefined {
  if (value === null) return undefined;
  const normalized = value.trim();
  return normalized && normalized.length <= maximum && !CONTROL_CHARACTERS.test(normalized)
    ? normalized
    : undefined;
}

function readCatalogSearch(params: URLSearchParams): StorefrontCatalogReturnSearch {
  const search: StorefrontCatalogReturnSearch = {};
  const query = safeText(singleParameter(params, "q"), MAX_SEARCH_LENGTH);
  const category = singleParameter(params, "category");
  const brand = singleParameter(params, "brand");
  const unit = safeText(singleParameter(params, "unit"), 40);
  if (query) search.q = query;
  if (category && UUID.test(category)) search.category = category.toLowerCase();
  if (brand && UUID.test(brand)) search.brand = brand.toLowerCase();
  if (unit) search.unit = unit;
  if (singleParameter(params, "available") === "1") search.available = "1";
  if (singleParameter(params, "priced") === "1") search.priced = "1";
  return search;
}

export function resolveStorefrontReturnTarget(value: unknown): StorefrontReturnTarget {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") ||
      value.length > 700 || CONTROL_CHARACTERS.test(value) || value.includes("#")) {
    return { pathname: "/" };
  }

  let parsed: URL;
  try {
    parsed = new URL(value, RETURN_ORIGIN);
  } catch {
    return { pathname: "/" };
  }
  if (parsed.origin !== RETURN_ORIGIN || parsed.username || parsed.password) {
    return { pathname: "/" };
  }

  if (parsed.pathname === "/") return { pathname: "/" };
  if (parsed.pathname === "/store") return { pathname: "/store" };
  if (parsed.pathname === "/products") {
    const query = safeText(singleParameter(parsed.searchParams, "q"), MAX_SEARCH_LENGTH);
    return { pathname: "/products", search: query ? { q: query } : {} };
  }
  if (parsed.pathname === "/catalog") {
    return { pathname: "/catalog", search: readCatalogSearch(parsed.searchParams) };
  }
  return { pathname: "/" };
}

export function serializeStorefrontReturnTarget(target: StorefrontReturnTarget): string {
  if (target.pathname === "/") return "/";
  if (target.pathname === "/store") return "/store";

  const params = new URLSearchParams();
  if (target.pathname === "/products") {
    if (target.search.q) params.set("q", target.search.q);
  } else {
    if (target.search.q) params.set("q", target.search.q);
    if (target.search.category) params.set("category", target.search.category);
    if (target.search.available === "1") params.set("available", "1");
    if (target.search.brand) params.set("brand", target.search.brand);
    if (target.search.unit) params.set("unit", target.search.unit);
    if (target.search.priced === "1") params.set("priced", "1");
  }
  const query = params.toString();
  return target.pathname + (query ? "?" + query : "");
}

export function buildStorefrontReturnPath(
  pathname: string,
  search: string,
  filters?: StorefrontReturnFilters,
): string {
  if (pathname.startsWith("/product/")) {
    const current = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    return serializeStorefrontReturnTarget(resolveStorefrontReturnTarget(singleParameter(current, "from")));
  }

  if (filters && ["/", "/store", "/catalog", "/products"].includes(pathname)) {
    const query = safeText(filters.query ?? null, MAX_SEARCH_LENGTH);
    if (pathname === "/products") {
      return serializeStorefrontReturnTarget({
        pathname: "/products",
        search: query ? { q: query } : {},
      });
    }

    const catalogSearch: StorefrontCatalogReturnSearch = {};
    const category = filters.categoryId?.trim() ?? "";
    const brand = filters.brandId?.trim() ?? "";
    const unit = safeText(filters.unit ?? null, 40);
    if (query) catalogSearch.q = query;
    if (category && UUID.test(category)) catalogSearch.category = category.toLowerCase();
    if (brand && UUID.test(brand)) catalogSearch.brand = brand.toLowerCase();
    if (unit) catalogSearch.unit = unit;
    if (filters.availableOnly === true) catalogSearch.available = "1";
    if (filters.priceDisplayableOnly === true) catalogSearch.priced = "1";

    const hasCatalogContext = Object.keys(catalogSearch).length > 0;
    if (pathname === "/catalog" || hasCatalogContext) {
      return serializeStorefrontReturnTarget({ pathname: "/catalog", search: catalogSearch });
    }
    return serializeStorefrontReturnTarget(resolveStorefrontReturnTarget(pathname));
  }

  return serializeStorefrontReturnTarget(resolveStorefrontReturnTarget(pathname + search));
}
