import { describe, expect, it } from "vitest";
import { buildCustomerAssetsCsv, type CustomerAssetExportRow } from "./customer-assets-export";

const asset: CustomerAssetExportRow = {
  asset_name: 'جهاز "مخزن"',
  manufacturer: "شركة",
  model: "M-1",
  serial_number: "SER-001",
  status: "active",
  purchase_date: "2026-12-01",
  purchase_evidence_note: null,
  source_order_id: "11111111-1111-4111-8111-111111111111",
  source_invoice_id: "22222222-2222-4222-8222-222222222222",
  warranty_reference: null,
  warranty_evidence_note: "ضمان المورد",
  warranty_start_date: "2026-12-01",
  warranty_end_date: "2027-12-01",
  coverage_reference: "COV-001",
  coverage_start_date: "2026-12-01",
  coverage_end_date: "2027-06-01",
};

describe("buildCustomerAssetsCsv", () => {
  it("exports public order and invoice references instead of internal identifiers", () => {
    const csv = buildCustomerAssetsCsv(
      [asset],
      [{ id: asset.source_order_id!, order_number: "SO-2026-001" }],
      [{ id: asset.source_invoice_id!, invoice_number: "INV-2026-001" }],
    );
    expect(csv.startsWith("\uFEFF\"الأصل\"")).toBe(true);
    expect(csv).toContain('"طلب SO-2026-001"');
    expect(csv).toContain('"فاتورة INV-2026-001"');
    expect(csv).not.toContain(asset.source_order_id!);
    expect(csv).not.toContain(asset.source_invoice_id!);
    expect(csv).not.toContain("customer_id");
    expect(csv).not.toMatch(/رصيد|تكلفة|هامش|سعر بيع/);
    expect(csv).toContain('"جهاز ""مخزن"""');
    expect(csv).toContain("\r\n");
  });

  it("neutralizes spreadsheet formulas after whitespace, BOM and zero-width prefixes", () => {
    const value = {
      ...asset,
      asset_name: "  =HYPERLINK(\"https://example.invalid\")",
      model: "\uFEFF+SUM(1,1)",
      serial_number: "\u200B@malicious",
    };
    const csv = buildCustomerAssetsCsv([value], [], []);
    expect(csv).toContain(`"'  =HYPERLINK(""https://example.invalid"")"`);
    expect(csv).toContain(`"'﻿+SUM(1,1)"`);
    expect(csv).toContain(`"'​@malicious"`);
  });

  it("does not leak an internal source id when its public display record was not loaded", () => {
    const csv = buildCustomerAssetsCsv([asset], [], []);
    expect(csv).toContain('"طلب مرتبط — الرقم غير متاح"');
    expect(csv).not.toContain(asset.source_order_id!);
    expect(csv).not.toContain(asset.source_invoice_id!);
  });

  it("exports a header-only CSV when no assets match the current filter", () => {
    const csv = buildCustomerAssetsCsv([], [], []);
    expect(csv.split("\r\n")).toHaveLength(2);
  });
});
