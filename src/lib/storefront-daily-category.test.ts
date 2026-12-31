import { describe, expect, it } from "vitest";
import type { Category } from "@/lib/types";
import { groupStorefrontCategories } from "@/lib/storefront-category-groups";
import { selectDailyStorefrontCategory } from "./storefront-daily-category";

function category(id: string, name: string, sort_order: number, parent_id: string | null = null): Category {
  return {
    id,
    name,
    name_en: null,
    code: null,
    description: null,
    parent_id,
    sort_order,
    is_active: true,
    icon: null,
  };
}

const groups = groupStorefrontCategories([
  category("root-b", "المنظفات", 20),
  category("child-b", "الصابون", 10, "root-b"),
  category("root-a", "المواد الغذائية", 10),
  category("child-a", "الأرز", 10, "root-a"),
]).groups;

describe("selectDailyStorefrontCategory", () => {
  it("returns no feature when there are no published category groups", () => {
    expect(selectDailyStorefrontCategory([], new Date("2026-12-31T12:00:00.000Z"))).toBeNull();
  });

  it("keeps the selected category stable for the same Yemen business day regardless of input order", () => {
    const now = new Date("2026-12-31T18:00:00.000Z");
    expect(selectDailyStorefrontCategory(groups, now)?.category.id)
      .toBe(selectDailyStorefrontCategory([...groups].reverse(), now)?.category.id);
  });

  it("rotates the featured category at midnight in Asia/Aden, not at UTC midnight", () => {
    const beforeYemenMidnight = new Date("2026-12-31T20:59:59.999Z");
    const afterYemenMidnight = new Date("2026-12-31T21:00:00.000Z");
    expect(selectDailyStorefrontCategory(groups, beforeYemenMidnight)?.category.id)
      .not.toBe(selectDailyStorefrontCategory(groups, afterYemenMidnight)?.category.id);
  });

  it("uses only root groups and preserves nested children within the chosen group", () => {
    const selected = selectDailyStorefrontCategory(groups, new Date("2026-12-31T18:00:00.000Z"));
    expect(selected?.category.parent_id).toBeNull();
    expect(selected?.children).toHaveLength(1);
    expect(selected?.children[0].parent_id).toBe(selected?.category.id);
  });

  it("returns null for an invalid clock value", () => {
    expect(selectDailyStorefrontCategory(groups, new Date(Number.NaN))).toBeNull();
  });
});
