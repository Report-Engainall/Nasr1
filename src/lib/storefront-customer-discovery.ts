import type { ProductWithInventory, Promotion } from "@/lib/types";

function isCustomerProductAvailable(product: ProductWithInventory): boolean {
  return product.is_active === true &&
    product.status === "active" &&
    typeof product.inventory?.quantity_available === "number" &&
    Number.isFinite(product.inventory.quantity_available) &&
    product.inventory.quantity_available > 0;
}

function safeLimit(limit: number, fallback: number): number {
  return Number.isFinite(limit) ? Math.max(0, Math.min(24, Math.floor(limit))) : fallback;
}

export function selectFeaturedCustomerProducts(
  products: readonly ProductWithInventory[],
  limit = 8,
): ProductWithInventory[] {
  const maximum = safeLimit(limit, 8);
  if (maximum === 0) return [];
  return products
    .filter((product) => product.is_featured === true && isCustomerProductAvailable(product))
    .slice(0, maximum);
}

export function selectLatestCustomerProducts(
  products: readonly ProductWithInventory[],
  limit = 8,
): ProductWithInventory[] {
  const maximum = safeLimit(limit, 8);
  if (maximum === 0) return [];

  return products
    .filter((product) =>
      isCustomerProductAvailable(product) &&
      typeof product.created_at === "string" &&
      Number.isFinite(Date.parse(product.created_at))
    )
    .slice()
    .sort((left, right) => Date.parse(right.created_at!) - Date.parse(left.created_at!))
    .slice(0, maximum);
}

/**
 * Campaign membership is the only signal used. The server's publication RPC
 * decides which campaigns are visible to this customer; discounts and final
 * prices remain server-authoritative at checkout.
 */
export function selectCampaignCustomerProducts(
  products: readonly ProductWithInventory[],
  promotions: readonly Promotion[],
  limit = 8,
): ProductWithInventory[] {
  const maximum = safeLimit(limit, 8);
  if (maximum === 0) return [];

  const activeCampaigns = promotions.filter((promotion) => promotion.is_active === true);
  if (activeCampaigns.length === 0) return [];

  const productIds = new Set<string>();
  const categoryIds = new Set<string>();
  for (const promotion of activeCampaigns) {
    for (const id of promotion.product_ids ?? []) {
      if (typeof id === "string" && id.trim()) productIds.add(id);
    }
    for (const id of promotion.category_ids ?? []) {
      if (typeof id === "string" && id.trim()) categoryIds.add(id);
    }
  }
  if (productIds.size === 0 && categoryIds.size === 0) return [];

  return products
    .filter((product) =>
      isCustomerProductAvailable(product) &&
      (productIds.has(product.id) || (product.category_id !== null && categoryIds.has(product.category_id)))
    )
    .slice(0, maximum);
}
