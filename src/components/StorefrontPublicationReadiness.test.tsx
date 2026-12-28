// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockRpc = vi.hoisted(() => vi.fn());

vi.mock("@/lib/supabase", () => ({
  supabase: { rpc: mockRpc },
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

import { StorefrontPublicationReadiness } from "./StorefrontPublicationReadiness";

const readiness = {
  publication_enabled: true,
  ready_to_publish: true,
  counts: {
    products: 648,
    active_products: 115,
    categories: 29,
    active_categories: 29,
    active_warehouses: 1,
    active_products_with_primary_image: 1,
    active_products_without_primary_image: 114,
    active_products_without_brand: 115,
    active_products_without_category: 1,
  },
  selected_warehouse_name: "المستودع الرئيسي",
  selected_warehouse_active: true,
  blockers: [],
  updated_at: "2026-12-28T01:00:00.000Z",
};

beforeEach(() => {
  mockRpc.mockReset().mockResolvedValue({ data: readiness, error: null });
});

afterEach(() => cleanup());

describe("StorefrontPublicationReadiness content diagnostics", () => {
  it("shows live image, brand and category gaps without turning them into publication blockers", async () => {
    render(<StorefrontPublicationReadiness />);

    await waitFor(() => expect(mockRpc).toHaveBeenCalledWith("get_admin_storefront_publication_status"));
    expect(await screen.findByText("اكتمال محتوى الأصناف النشطة")).toBeInTheDocument();

    const imageGap = screen.getByText("بلا صورة رئيسية").closest("div")?.parentElement;
    const brandGap = screen.getByText("بلا علامة تجارية").closest("div")?.parentElement;
    const categoryGap = screen.getByText("بلا تصنيف").closest("div")?.parentElement;
    expect(imageGap && within(imageGap).getByText((114).toLocaleString("ar"))).toBeInTheDocument();
    expect(brandGap && within(brandGap).getByText((115).toLocaleString("ar"))).toBeInTheDocument();
    expect(categoryGap && within(categoryGap).getByText((1).toLocaleString("ar"))).toBeInTheDocument();
    expect(screen.getByText("المتطلبات الأساسية مكتملة")).toBeInTheDocument();
    expect(screen.getByText(/هذه مؤشرات جودة للمحتوى التجاري/)).toBeInTheDocument();
    expect(mockRpc).toHaveBeenCalledTimes(1);
  });

  it("keeps the existing diagnostics visible when the database migration is not applied yet", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ...readiness,
        counts: {
          products: 648,
          active_products: 115,
          categories: 29,
          active_categories: 29,
          active_warehouses: 1,
        },
      },
      error: null,
    });

    render(<StorefrontPublicationReadiness />);

    expect(await screen.findByText(/تفاصيل جودة المحتوى غير متاحة بعد/)).toBeInTheDocument();
    expect(screen.getByText("المتطلبات الأساسية مكتملة")).toBeInTheDocument();
  });

  it("uses the diagnostics RPC only; it does not offer a data mutation", async () => {
    render(<StorefrontPublicationReadiness />);

    await screen.findByText("اكتمال محتوى الأصناف النشطة");
    expect(mockRpc.mock.calls.every(([name]) => name === "get_admin_storefront_publication_status")).toBe(true);
  });
});
