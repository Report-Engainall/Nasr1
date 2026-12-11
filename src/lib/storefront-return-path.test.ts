import { describe, expect, it } from "vitest";
import {
  buildStorefrontReturnPath,
  resolveStorefrontReturnTarget,
  serializeStorefrontReturnTarget,
} from "@/lib/storefront-return-path";

const categoryId = "11111111-1111-4111-8111-111111111111";
const brandId = "22222222-2222-4222-8222-222222222222";

describe("safe storefront return navigation", () => {
  it("preserves server-backed catalog search and filter context when a product is opened", () => {
    const path = buildStorefrontReturnPath(
      "/catalog",
      "?q=%D8%A3%D8%B1%D8%B2&category=" + categoryId + "&available=1&brand=" + brandId + "&unit=%D9%83%D8%B1%D8%AA%D9%88%D9%86&priced=1",
    );
    expect(path).toBe(
      "/catalog?q=%D8%A3%D8%B1%D8%B2&category=" + categoryId + "&available=1&brand=" + brandId + "&unit=%D9%83%D8%B1%D8%AA%D9%88%D9%86&priced=1",
    );
  });

  it("keeps the original catalog context when a customer opens a recommended product from a product page", () => {
    const from = "/catalog?q=rice&available=1&brand=" + brandId;
    expect(buildStorefrontReturnPath(
      "/product/33333333-3333-4333-8333-333333333333",
      "?from=" + encodeURIComponent(from),
    )).toBe(from);
  });

  it("preserves the supported product search alias without copying unrelated query values", () => {
    expect(buildStorefrontReturnPath("/products", "?q=soap&utm_source=campaign"))
      .toBe("/products?q=soap");
  });

  it("drops duplicate, malformed and unknown catalogue filters instead of replaying arbitrary parameters", () => {
    const target = resolveStorefrontReturnTarget(
      "/catalog?q=soap&q=stale&category=not-a-uuid&brand=" + brandId + "&unit=  box  &admin=1&priced=true",
    );
    expect(target).toEqual({
      pathname: "/catalog",
      search: { brand: brandId, unit: "box" },
    });
    expect(serializeStorefrontReturnTarget(target)).toBe("/catalog?brand=" + brandId + "&unit=box");
  });

  it("fails closed for external destinations, protocol-relative URLs and unsupported account routes", () => {
    expect(resolveStorefrontReturnTarget("https://evil.example/steal")).toEqual({ pathname: "/" });
    expect(resolveStorefrontReturnTarget("//evil.example/steal")).toEqual({ pathname: "/" });
    expect(resolveStorefrontReturnTarget("/admin?next=/store")).toEqual({ pathname: "/" });
    expect(resolveStorefrontReturnTarget("/product/33333333-3333-4333-8333-333333333333")).toEqual({ pathname: "/" });
  });

  it("returns to the store home for direct product links with no trusted return context", () => {
    expect(buildStorefrontReturnPath(
      "/product/33333333-3333-4333-8333-333333333333",
      "",
    )).toBe("/");
  });

  it("preserves in-page search and filters when the customer starts from the store home route", () => {
    expect(buildStorefrontReturnPath("/", "", {
      query: "rice",
      categoryId,
      availableOnly: true,
      brandId,
      unit: "carton",
      priceDisplayableOnly: true,
    })).toBe("/catalog?q=rice&category=" + categoryId + "&available=1&brand=" + brandId + "&unit=carton&priced=1");
  });

  it("returns to the selected store route when no home-page filters are active", () => {
    expect(buildStorefrontReturnPath("/", "", {
      query: "",
      categoryId: null,
      availableOnly: false,
      brandId: null,
      unit: null,
      priceDisplayableOnly: false,
    })).toBe("/");
  });

  it("removes search values containing decoded control characters", () => {
    expect(resolveStorefrontReturnTarget("/catalog?q=rice%00stale&unit=carton")).toEqual({
      pathname: "/catalog",
      search: { unit: "carton" },
    });
  });

  it("does not reuse a duplicated or administrative from parameter on a product route", () => {
    const productPath = "/product/33333333-3333-4333-8333-333333333333";
    expect(buildStorefrontReturnPath(productPath, "?from=%2Fadmin")).toBe("/");
    expect(buildStorefrontReturnPath(productPath, "?from=%2Fstore&from=%2Fadmin")).toBe("/");
  });
});
