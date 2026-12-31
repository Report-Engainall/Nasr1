// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; [key: string]: unknown }) => (
    <a href={to} {...props}>{children}</a>
  ),
  useLocation: () => ({ pathname: "/orders" }),
}));

import { CustomerRouteShell } from "./CustomerRouteShell";

afterEach(() => cleanup());

describe("customer route shell", () => {
  it("exposes all 29 customer destinations and five mobile essentials on standalone pages", () => {
    render(<CustomerRouteShell><div>محتوى صفحة العميل</div></CustomerRouteShell>);

    const sidebar = document.querySelector("aside.sf-side-nav");
    expect(sidebar).toHaveAttribute("aria-hidden", "true");
    expect(sidebar?.querySelectorAll("a")).toHaveLength(29);
    for (const path of [
      "/",
      "/catalog",
      "/search/advanced",
      "/offers",
      "/reorder",
      "/shopping-lists",
      "/wishlist",
      "/compare",
      "/barcode",
      "/orders",
      "/reservations",
      "/quotes",
      "/invoices",
      "/payments",
      "/finance",
      "/loyalty",
      "/statement",
      "/returns",
      "/company/members",
      "/company/contacts",
      "/addresses",
      "/my-devices",
      "/offline",
      "/notifications",
      "/service-cases",
      "/assistant",
      "/help",
      "/profile",
      "/account/password",
    ]) {
      expect(sidebar?.querySelector(`a[href="${path}"]`), path).not.toBeNull();
    }
    expect(sidebar?.querySelector('a[href="/profile"]')).toHaveTextContent("حسابي وإعداداتي");
    expect(sidebar?.querySelector('a[href^="/admin"], a[href*="supplier"], a[href*="warehouse"]')).toBeNull();

    const mobileNav = screen.getByRole("navigation", { name: "التنقل السفلي للعميل" });
    expect(within(mobileNav).getAllByRole("link")).toHaveLength(5);
    expect(within(mobileNav).getByRole("link", { name: "حسابي" })).toHaveAttribute("href", "/profile");
    expect(within(mobileNav).getByRole("link", { name: "السلة" })).toHaveAttribute("href", "/cart");

    expect(screen.getByRole("link", { name: "الإشعارات" })).toHaveAttribute("href", "/notifications");
    expect(screen.getByText("محتوى صفحة العميل")).toBeInTheDocument();
  });

  it("opens the extended customer menu only when requested and closes it after navigation", () => {
    render(<CustomerRouteShell><div>الصفحة</div></CustomerRouteShell>);
    const sidebar = document.querySelector("aside.sf-side-nav");
    const toggle = screen.getByRole("button", { name: "فتح قائمة العميل" });
    expect(sidebar).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(toggle);
    expect(sidebar).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByRole("button", { name: "طي قائمة العميل" })).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(sidebar!.querySelector('a[href="/invoices"]')!);
    expect(sidebar).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "فتح قائمة العميل" })).toHaveAttribute("aria-expanded", "false");
  });
});
