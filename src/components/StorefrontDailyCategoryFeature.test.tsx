// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { Category } from "@/lib/types";
import { groupStorefrontCategories } from "@/lib/storefront-category-groups";
import { storefrontCategorySlug } from "@/lib/storefront-slugs";
import { StorefrontDailyCategoryFeature } from "./StorefrontDailyCategoryFeature";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: unknown }) => (
    <a href={String(to)} {...props}>{children}</a>
  ),
}));

function category(id: string, name: string, parent_id: string | null): Category {
  return {
    id,
    name,
    name_en: null,
    code: null,
    description: null,
    parent_id,
    sort_order: 10,
    is_active: true,
    icon: null,
  };
}

afterEach(() => cleanup());

describe("StorefrontDailyCategoryFeature", () => {
  it("links to the existing parent landing page without replacing the catalog filter contract", () => {
    const parent = category("root-food", "المواد الغذائية", null);
    const child = category("rice-child", "الأرز", parent.id);
    const group = groupStorefrontCategories([parent, child]).groups[0];

    render(<StorefrontDailyCategoryFeature group={group} counts={{ [parent.id]: 3, [child.id]: 7 }} />);

    const region = screen.getByRole("region", { name: "تصنيف اليوم" });
    expect(region).toHaveTextContent("المواد الغذائية");
    expect(region).toHaveTextContent((10).toLocaleString("ar-YE") + " صنف");
    expect(screen.getByRole("link", { name: "تصفح تصنيف اليوم: المواد الغذائية" }))
      .toHaveAttribute("href", "/category/" + storefrontCategorySlug(parent));
  });

  it("keeps a category visible when it has no direct product count but has counted child products", () => {
    const parent = category("root-cleaning", "المنظفات", null);
    const child = category("soap-child", "الصابون", parent.id);
    const group = groupStorefrontCategories([parent, child]).groups[0];

    render(<StorefrontDailyCategoryFeature group={group} counts={{ [child.id]: 4 }} />);

    expect(screen.getByTestId("storefront-daily-category")).toHaveTextContent((4).toLocaleString("ar-YE") + " صنف");
  });
});
