// @vitest-environment jsdom
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; [key: string]: unknown }) => (
    <a href={to} {...props}>{children}</a>
  ),
}));

vi.mock("./StorefrontCustomerNav", () => ({
  StorefrontSideNav: () => null,
}));

import { CustomerRouteShell } from "./CustomerRouteShell";

afterEach(() => {
  cleanup();
  document.querySelector('meta[name="theme-color"]')?.remove();
});

describe("customer portal browser theme", () => {
  it("sets the Alamri-aligned browser theme color and restores the previous value", () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#14532d";
    document.head.appendChild(meta);

    const view = render(createElement(CustomerRouteShell, null, createElement("div", null, "الصفحة")));
    expect(meta.content).toBe("#0e8fa3");

    view.unmount();
    expect(meta.content).toBe("#14532d");
  });
});
