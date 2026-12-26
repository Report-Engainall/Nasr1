// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AdminProductCatalogDetails } from "./AdminProductCatalogDetails";

afterEach(() => cleanup());

describe("compact admin product catalogue details", () => {
  it("keeps secondary catalogue metadata collapsed until an operator expands it", () => {
    render(
      <AdminProductCatalogDetails
        itemCode="RICE-01"
        sku="SKU-01"
        barcode="628000000001"
        categoryName="مواد غذائية"
        description="أرز بسمتي"
        featured
        sortOrder={5}
      />,
    );

    const summary = screen.getByText("تفاصيل الصنف");
    const disclosure = summary.closest("details");
    expect(disclosure).not.toHaveAttribute("open");

    fireEvent.click(summary);

    expect(disclosure).toHaveAttribute("open");
    expect(screen.getByText("RICE-01")).toBeVisible();
    expect(screen.getByText("SKU-01")).toBeVisible();
    expect(screen.getByText("628000000001")).toBeVisible();
    expect(screen.getByText("مواد غذائية")).toBeVisible();
    expect(screen.getByText("أرز بسمتي")).toBeVisible();
    expect(screen.getByText("مميز · ترتيب 5")).toBeVisible();
  });

  it("omits absent SKU and barcode instead of showing empty placeholders", () => {
    render(
      <AdminProductCatalogDetails
        itemCode="ITEM-02"
        sku={null}
        barcode={null}
        categoryName="غير مصنف"
        description={null}
        featured={false}
        sortOrder={0}
      />,
    );

    fireEvent.click(screen.getByText("تفاصيل الصنف"));

    expect(screen.queryByText("SKU")).not.toBeInTheDocument();
    expect(screen.queryByText("الباركود")).not.toBeInTheDocument();
    expect(screen.getByText("ITEM-02")).toBeVisible();
    expect(screen.getByText("عادي · ترتيب 0")).toBeVisible();
  });
});
