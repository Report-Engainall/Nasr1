// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; [key: string]: unknown }) => (
    <a href={to} {...props}>{children}</a>
  ),
}));

import {
  CUSTOMER_HOME_SECTIONS,
  CUSTOMER_HOME_SHORTCUTS,
  shouldShowCustomerHomeHub,
  StorefrontCustomerHub,
} from "./StorefrontCustomerHub";

afterEach(() => cleanup());

describe("storefront customer home hub", () => {
  it("exposes the existing shopping, finance and self-service routes without internal workspaces", () => {
    render(<StorefrontCustomerHub />);

    const navigation = screen.getByRole("navigation", { name: "خدمات حساب التاجر" });
    expect(within(navigation).getAllByRole("link")).toHaveLength(CUSTOMER_HOME_SHORTCUTS.length);

    const expectedLinks = [
      ["/catalog", "تسوق وابدأ طلباً"],
      ["/categories", "تصنيفات المنتجات"],
      ["/cart", "سلة المشتريات"],
      ["/offers", "العروض التجارية"],
      ["/quotes", "عروض الأسعار"],
      ["/reorder", "إعادة الطلب"],
      ["/orders", "طلباتي"],
      ["/wishlist", "المفضلة"],
      ["/barcode", "ماسح الباركود"],
      ["/shopping-lists", "قوائم الشراء الدورية"],
      ["/assistant", "المساعد الذكي"],
      ["/invoices", "فواتيري"],
      ["/statement", "كشف حسابي"],
      ["/payments", "مدفوعاتي"],
      ["/finance", "مركزي المالي"],
      ["/returns", "المرتجعات"],
      ["/addresses", "عناوين التوصيل"],
      ["/company/members", "مستخدمو المنشأة"],
      ["/company/contacts", "جهات اتصال المنشأة"],
      ["/service-cases", "خدمة العملاء"],
      ["/notifications", "التنبيهات"],
      ["/help", "مركز المساعدة"],
      ["/profile", "ملفي التجاري"],
    ] as const;

    const renderedLinks = Array.from(navigation.querySelectorAll<HTMLAnchorElement>("a"));
    expect(renderedLinks).toHaveLength(expectedLinks.length);

    for (const [path, label] of expectedLinks) {
      const customerLink = renderedLinks.find((item) => item.getAttribute("href") === path);
      expect(customerLink, `missing customer link: ${path}`).toBeDefined();
      expect(customerLink?.textContent).toContain(label);
    }

    expect(navigation.querySelector('a[href^="/admin"]')).not.toBeInTheDocument();
    expect(navigation.querySelector('a[href*="supplier"], a[href*="warehouse"], a[href*="admin"]')).not.toBeInTheDocument();
    expect(CUSTOMER_HOME_SECTIONS).toHaveLength(2);
  });

  it("provides a useful Arabic title and explanation for every destination", () => {
    expect(CUSTOMER_HOME_SHORTCUTS.every((item) => item.title.trim() && item.description.trim())).toBe(true);
  });
});

describe("customer home hub access policy", () => {
  const customer = { profileId: "customer-profile", isStaff: false, roles: ["customer"] };

  it("requires a real customer profile and excludes staff identities", () => {
    expect(shouldShowCustomerHomeHub(customer)).toBe(true);
    expect(shouldShowCustomerHomeHub(null)).toBe(false);
    expect(shouldShowCustomerHomeHub({ ...customer, profileId: "  " })).toBe(false);
    expect(shouldShowCustomerHomeHub({ ...customer, roles: [] })).toBe(false);
    expect(shouldShowCustomerHomeHub({ ...customer, isStaff: true, roles: ["customer", "manager"] })).toBe(false);
    expect(shouldShowCustomerHomeHub({ ...customer, roles: ["customer_manager"] })).toBe(false);
  });
});
