import type { StorefrontCategoryGroup } from "@/lib/storefront-category-groups";

const DAY_MS = 24 * 60 * 60 * 1000;
const STORE_TIME_ZONE = "Asia/Aden";

/**
 * Select one published root category for the current Yemen business day.
 * Selection is deterministic across devices and only affects the featured
 * navigation card; catalog filtering remains owned by the existing category route.
 */
export function selectDailyStorefrontCategory(
  groups: readonly StorefrontCategoryGroup[],
  now: Date = new Date(),
): StorefrontCategoryGroup | null {
  if (!Array.isArray(groups) || groups.length === 0 || !Number.isFinite(now.getTime())) return null;

  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: STORE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    dateParts.find((value) => value.type === type)?.value ?? "";
  const year = Number(part("year"));
  const month = Number(part("month"));
  const day = Number(part("day"));
  if (!Number.isSafeInteger(year) || !Number.isSafeInteger(month) || !Number.isSafeInteger(day)) return null;

  const dayOrdinal = Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
  const ordered = [...groups].sort((left, right) => {
    const leftOrder = Number.isFinite(left.category.sort_order) ? left.category.sort_order : 0;
    const rightOrder = Number.isFinite(right.category.sort_order) ? right.category.sort_order : 0;
    return leftOrder - rightOrder || left.category.id.localeCompare(right.category.id);
  });
  const index = ((dayOrdinal % ordered.length) + ordered.length) % ordered.length;
  return ordered[index] ?? null;
}
