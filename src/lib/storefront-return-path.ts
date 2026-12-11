export type StorefrontReturnDestination =
  | { to: "/" }
  | { to: "/catalog" }
  | { to: "/cart" }
  | { to: "/orders" }
  | { to: "/wishlist" }
  | { to: "/compare" }
  | { to: "/loyalty" }
  | { to: "/product/$id"; params: { id: string } };

const PRODUCT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATIC_DESTINATIONS: Record<string, StorefrontReturnDestination> = {
  "/": { to: "/" },
  "/catalog": { to: "/catalog" },
  "/cart": { to: "/cart" },
  "/orders": { to: "/orders" },
  "/wishlist": { to: "/wishlist" },
  "/compare": { to: "/compare" },
  "/loyalty": { to: "/loyalty" },
};

/**
 * Accepts only known same-origin customer routes. Rejects protocol-relative,
 * absolute, encoded-separator, query, fragment, backslash and admin destinations.
 */
export function resolveStorefrontReturnDestination(
  candidate: unknown,
  fallback: StorefrontReturnDestination = { to: "/cart" },
): StorefrontReturnDestination {
  if (typeof candidate !== "string") return fallback;
  const value = candidate.trim();
  if (!value || !value.startsWith("/") || value.startsWith("//") ||
      value.includes("\\") || value.includes("?") || value.includes("#") ||
      /%(?:2f|5c|00)/i.test(value) || /[\u0000-\u001f\u007f]/.test(value)) {
    return fallback;
  }

  const staticDestination = STATIC_DESTINATIONS[value];
  if (staticDestination) return staticDestination;

  const productMatch = /^\/product\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(value);
  if (productMatch && PRODUCT_ID.test(productMatch[1]!)) {
    return { to: "/product/$id", params: { id: productMatch[1]! } };
  }
  return fallback;
}

export function resolveCheckoutReturnDestination(candidate: unknown): StorefrontReturnDestination {
  return resolveStorefrontReturnDestination(candidate, { to: "/cart" });
}

export function resolveCartReturnDestination(candidate: unknown): StorefrontReturnDestination {
  return resolveStorefrontReturnDestination(candidate, { to: "/catalog" });
}


export function storefrontReturnHref(destination: StorefrontReturnDestination): string {
  if (destination.to === "/product/$id") return "/product/" + encodeURIComponent(destination.params.id);
  return destination.to;
}
