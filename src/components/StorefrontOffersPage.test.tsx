// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const hookMocks = vi.hoisted(() => ({ useFetch: vi.fn() }));

vi.mock("@/lib/useFetch", () => ({ useFetch: hookMocks.useFetch }));
vi.mock("@/lib/api", () => ({
  fetchProducts: vi.fn(),
  fetchStorefrontPromotions: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    children,
    ...props
  }: {
    to: string;
    params?: { id?: string };
    children: ReactNode;
    [key: string]: unknown;
  }) => {
    const href = to === "/product/$id" && params?.id ? "/product/" + params.id : to;
    return <a href={href} {...props}>{children}</a>;
  },
}));

import { fetchProducts, fetchStorefrontPromotions } from "@/lib/api";
import { useFetch } from "@/lib/useFetch";
import { StorefrontOffersPage } from "./StorefrontOffersPage";

const productId = "f36d17d5-9ffb-4d5f-92d3-cd61a3d806ab";
const baseProduct = {
  id: productId,
  name: "قهوة الأغبري",
  item_code: "COFFEE-001",
  sku: "COFFEE-001",
  category_id: null,
  is_active: true,
  status: "active",
};
const promotion = {
  id: "promo-1",
  title: "عرض القهوة",
  description: "عرض منشور للعملاء المؤهلين",
  discount_type: "percentage",
  discount_value: 10,
  product_ids: [productId],
  category_ids: [],
  start_date: "2026-12-01",
  end_date: "2026-12-31",
  is_active: true,
};

function setQueryData(product: Record<string, unknown>) {
  const productState = {
    data: [product],
    loading: false,
    error: null,
    refreshError: null,
    refetch: vi.fn(),
  };
  const promotionState = {
    data: [promotion],
    loading: false,
    error: null,
    refreshError: null,
    refetch: vi.fn(),
  };

  hookMocks.useFetch.mockImplementation(((fetcher: unknown) =>
    fetcher === fetchStorefrontPromotions ? promotionState : productState
  ) as typeof useFetch);
}

beforeEach(() => {
  hookMocks.useFetch.mockReset();
  setQueryData({
    ...baseProduct,
    image_url: "https://images.example.test/coffee.png",
  });
});

afterEach(() => cleanup());

describe("customer published offers", () => {
  it("opens each included product and renders only a safe public product image", () => {
    render(<StorefrontOffersPage />);

    const productLink = screen.getByRole("link", { name: "عرض المنتج قهوة الأغبري" });
    expect(productLink).toHaveAttribute("href", "/product/" + productId);
    expect(productLink.querySelector("img")).toHaveAttribute(
      "src",
      "https://images.example.test/coffee.png",
    );
    expect(screen.getByRole("heading", { name: "عرض القهوة" })).toBeInTheDocument();
  });

  it("withholds signed or non-HTTPS product image URLs and keeps the product reachable", () => {
    cleanup();
    setQueryData({
      ...baseProduct,
      image_url: "https://images.example.test/coffee.png?token=private",
    });
    render(<StorefrontOffersPage />);

    const productLink = screen.getByRole("link", { name: "عرض المنتج قهوة الأغبري" });
    expect(productLink).toHaveAttribute("href", "/product/" + productId);
    expect(productLink.querySelector("img")).not.toBeInTheDocument();
    expect(productLink.querySelector("svg")).toBeInTheDocument();
    expect(document.querySelector('img[src*="token=private"]')).not.toBeInTheDocument();
  });
});
