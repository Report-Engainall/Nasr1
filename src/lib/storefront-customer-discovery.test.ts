import { describe, expect, it } from "vitest";
import type { ProductWithInventory } from "@/lib/types";
import { selectFeaturedCustomerProducts } from "./storefront-customer-discovery";

function product(
  id: string,
  overrides: Partial<ProductWithInventory> = {},
): ProductWithInventory {
  return {
    id,
    name: id,
    item_code: id,
    unit: "كرتون",
    is_featured: true,
    is_active: true,
    status: "active",
    inventory: { quantity_available: 5 } as ProductWithInventory["inventory"],
    ...overrides,
  } as ProductWithInventory;
}

describe("selectFeaturedCustomerProducts", () => {
  it("shows only server-featured active products with known positive availability", () => {
    const result = selectFeaturedCustomerProducts([
      product("featured"),
      product("not-featured", { is_featured: false }),
      product("inactive", { status: "inactive" }),
      product("out-of-stock", { inventory: { quantity_available: 0 } as ProductWithInventory["inventory"] }),
      product("unknown-stock", { inventory: undefined }),
      product("not-published", { is_active: false }),
    ]);

    expect(result.map((item) => item.id)).toEqual(["featured"]);
  });

  it("caps the section and treats a zero/invalid limit as empty", () => {
    const items = Array.from({ length: 12 }, (_, index) => product("product-" + index));
    expect(selectFeaturedCustomerProducts(items, 3)).toHaveLength(3);
    expect(selectFeaturedCustomerProducts(items, 0)).toEqual([]);
    expect(selectFeaturedCustomerProducts(items, Number.NaN)).toHaveLength(8);
  });
});
