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

import { CUSTOMER_HOME_SHORTCUTS, StorefrontCustomerHub } from "./StorefrontCustomerHub";

afterEach(() => cleanup());

describe("storefront customer home hub", () => {
  it("exposes only customer self-service destinations", () => {
    render(<StorefrontCustomerHub />);

    const navigation = screen.getByRole("navigation", { name: "روابط حساب التاجر" });
    expect(within(navigation).getAllByRole("link")).toHaveLength(CUSTOMER_HOME_SHORTCUTS.length);
    for (const path of [
      "/orders", "/offers", "/quotes", "/reorder", "/wishlist", "/returns",
      "/addresses", "/service-cases", "/notifications", "/company/contacts", "/profile",
    ]) {
      expect(within(navigation).getByRole("link", { name: new RegExp(path === "/orders" ? "طلباتي" : path === "/offers" ? "العروض التجارية" : path === "/quotes" ? "عروض الأسعار" : path === "/reorder" ? "إعادة الطلب" : path === "/wishlist" ? "المفضلة" : path === "/returns" ? "المرتجعات" : path === "/addresses" ? "عناوين التوصيل" : path === "/service-cases" ? "خدمة العملاء" : path === "/notifications" ? "التنبيهات" : path === "/company/contacts" ? "جهات اتصال المنشأة" : "ملفي التجاري") })).toHaveAttribute("href", path);
    }
    expect(navigation.querySelector('a[href^="/admin"]')).not.toBeInTheDocument();
    expect(navigation.querySelector('a[href*="supplier"], a[href*="warehouse"], a[href*="finance"]')).not.toBeInTheDocument();
  });

  it("provides usable Arabic labels and descriptions for every shortcut", () => {
    expect(CUSTOMER_HOME_SHORTCUTS.every((item) => item.title.trim() && item.description.trim())).toBe(true);
    expect(CUSTOMER_HOME_SHORTCUTS.some((item) => item.to === "/profile")).toBe(true);
  });
});
