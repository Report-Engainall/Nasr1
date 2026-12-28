import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  new URL("../../supabase/migrations/20261228010000_admin_storefront_content_readiness.sql", import.meta.url),
  "utf8",
);

describe("admin storefront content readiness migration", () => {
  it("retains the tenant-derived admin/manager authorization boundary", () => {
    expect(migration).toContain("public.get_admin_storefront_publication_status()");
    expect(migration).toContain("SECURITY DEFINER");
    expect(migration).toContain("SET search_path = ''");
    expect(migration).toContain("auth.uid() IS NULL");
    expect(migration).toContain("p.organization_id = v_org");
    expect(migration).toContain("r.role IN ('admin', 'manager')");
  });

  it("reports only active-product media and metadata gaps", () => {
    expect(migration).toContain("active_products_with_primary_image");
    expect(migration).toContain("active_products_without_primary_image");
    expect(migration).toContain("active_products_without_brand");
    expect(migration).toContain("active_products_without_category");
    expect(migration).toContain("p.status = 'active'");
    expect(migration).toContain("p.brand_id IS NULL");
    expect(migration).toContain("p.category_id IS NULL");
    expect(migration).toContain("lower(btrim(coalesce(p.image_url, ''))) LIKE 'https://%'");
  });

  it("does not alter product, pricing, warehouse, publication or inventory records", () => {
    expect(migration).not.toMatch(/\bINSERT\s+INTO\s+(?:public\.)?(?:products|product_prices|inventory_balances|storefront_publication_config)/i);
    expect(migration).not.toMatch(/\bUPDATE\s+(?:public\.)?(?:products|product_prices|inventory_balances|storefront_publication_config)/i);
    expect(migration).not.toMatch(/\bDELETE\s+FROM\s+(?:public\.)?(?:products|product_prices|inventory_balances|storefront_publication_config)/i);
    expect(migration).toContain("REVOKE ALL ON FUNCTION public.get_admin_storefront_publication_status()");
    expect(migration).toContain("FROM PUBLIC, anon, authenticated, service_role");
    expect(migration).toContain("GRANT EXECUTE ON FUNCTION public.get_admin_storefront_publication_status()");
  });
});
