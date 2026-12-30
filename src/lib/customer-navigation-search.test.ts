import { describe, expect, it } from "vitest";
import { normalizeCustomerNavigationSearch } from "./customer-navigation-search";

describe("customer navigation search normalization", () => {
  it("matches hamza and madda alef variants using a plain alef query", () => {
    expect(normalizeCustomerNavigationSearch("أمان الحساب")).toBe("امان الحساب");
    expect(normalizeCustomerNavigationSearch("إدارة العملاء")).toBe("ادارة العملاء");
    expect(normalizeCustomerNavigationSearch("آلية الطلب")).toBe("الية الطلب");
  });

  it("removes tashkeel and tatweel without changing the visible label", () => {
    expect(normalizeCustomerNavigationSearch("الإِشْعَارَات")).toBe("الاشعارات");
    expect(normalizeCustomerNavigationSearch("خــدمات")).toBe("خدمات");
  });

  it("keeps route searches case-insensitive and preserves path separators", () => {
    expect(normalizeCustomerNavigationSearch("/ACCOUNT/Password")).toBe("/account/password");
  });

  it("collapses whitespace and handles presentation-form compatibility", () => {
    expect(normalizeCustomerNavigationSearch("  أمان   الحساب  ")).toBe("امان الحساب");
  });
});
