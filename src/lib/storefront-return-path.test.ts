import { describe, expect, it } from "vitest";
import {
  resolveCartReturnDestination,
  resolveCheckoutReturnDestination,
  resolveStorefrontReturnDestination,
} from "./storefront-return-path";

const PRODUCT_ID = "10000000-0000-4000-8000-000000000001";

describe("customer storefront return paths", () => {
  it("allows known same-origin customer routes", () => {
    expect(resolveCheckoutReturnDestination("/cart")).toEqual({ to: "/cart" });
    expect(resolveCartReturnDestination("/orders")).toEqual({ to: "/orders" });
    expect(resolveStorefrontReturnDestination("/loyalty")).toEqual({ to: "/loyalty" });
    expect(resolveStorefrontReturnDestination("/product/" + PRODUCT_ID)).toEqual({
      to: "/product/$id",
      params: { id: PRODUCT_ID },
    });
  });

  it("uses a safe route default for admin, auth and unknown application paths", () => {
    for (const value of ["/admin", "/admin/orders", "/login", "/company/members", "/unknown"]) {
      expect(resolveCheckoutReturnDestination(value)).toEqual({ to: "/cart" });
      expect(resolveCartReturnDestination(value)).toEqual({ to: "/catalog" });
    }
  });

  it("rejects absolute URLs, protocol-relative URLs and path traversal", () => {
    for (const value of [
      "https://attacker.example",
      "//attacker.example/path",
      "/\\\\attacker.example",
      "/%2f%2fattacker.example",
      "/../admin",
      "/product/../../admin",
      "/admin%2forders",
      "/admin%5corders",
    ]) {
      expect(resolveStorefrontReturnDestination(value)).toEqual({ to: "/cart" });
    }
  });

  it("rejects query strings and fragments instead of preserving unvalidated parameters", () => {
    expect(resolveStorefrontReturnDestination("/cart?next=/admin")).toEqual({ to: "/cart" });
    expect(resolveStorefrontReturnDestination("/catalog#admin")).toEqual({ to: "/cart" });
  });

  it("rejects malformed product IDs and non-string input", () => {
    expect(resolveStorefrontReturnDestination("/product/not-a-uuid")).toEqual({ to: "/cart" });
    expect(resolveStorefrontReturnDestination(null)).toEqual({ to: "/cart" });
    expect(resolveStorefrontReturnDestination({ to: "/admin" })).toEqual({ to: "/cart" });
  });

  it("accepts custom fallbacks without widening the destination allowlist", () => {
    expect(resolveStorefrontReturnDestination("/admin", { to: "/catalog" })).toEqual({ to: "/catalog" });
  });
});
