import type { ProductWithInventory } from "@/lib/types";

/**
 * Customer discovery must use the server's featured flag and a known positive
 * available quantity. Unknown inventory is not treated as available.
 */
export function selectFeaturedCustomerProducts(
  products: readonly ProductWithInventory[],
  limit = 8,
): ProductWithInventory[] {
  const maximum = Number.isFinite(limit) ? Math.max(0, Math.min(24, Math.floor(limit))) : 8;
  if (maximum === 0) return [];

  return products
    .filter((product) =>
      product.is_featured === true &&
      product.is_active === true &&
      product.status === "active" &&
      typeof product.inventory?.quantity_available === "number" &&
      Number.isFinite(product.inventory.quantity_available) &&
      product.inventory.quantity_available > 0
    )
    .slice(0, maximum);
}
