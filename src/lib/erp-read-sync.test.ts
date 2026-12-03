import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/lib/supabase", () => ({
  supabase: { functions: { invoke: mocks.invoke } },
}));
import { mapErpReadSyncError, parseErpReadSyncResult, runErpReadSync } from "./erp-read-sync";

const complete = {
  status: "complete",
  pages_committed: 2,
  records_read: 38,
  counts: { created: 8, updated: 10, unchanged: 20, rejected: 0, conflicted: 0 },
  checkpoint: {
    version: 12,
    has_cursor: false,
    pending_watermark: null,
    completed_watermark: "2026-11-28T00:45:00Z",
  },
  preview: {
    records: [{
      externalId: "ERP-INVOICE-1001",
      sourceUpdatedAt: "2026-11-28T00:45:00Z",
      lastDisposition: "created",
      lastDispositionReason: null,
      fields: { document_number: "INV-1001", currency_code: "YER", total_amount: "1250.7500" },
    }],
    total: 1,
    limit: 20,
    offset: 0,
    checkpointVersion: 12,
    hasCursor: false,
    pendingWatermark: null,
    completedWatermark: "2026-11-28T00:45:00Z",
  },
  preview_error: null,
  receipts: null,
  receipts_error: null,
};

describe("ERP read-sync client contract", () => {
  it("parses a completed source snapshot with exact counters and watermarks", () => {
    expect(parseErpReadSyncResult(complete, "customer_financial_documents")).toEqual(complete);
  });

  it("parses a resumable page without exposing the opaque cursor", () => {
    const result = parseErpReadSyncResult({
      ...complete,
      status: "continuation_required",
      checkpoint: {
        version: 13,
        has_cursor: true,
        pending_watermark: "2026-11-28T00:50:00Z",
        completed_watermark: "2026-11-28T00:45:00Z",
      },
    }, "customer_financial_documents");
    expect(result.status).toBe("continuation_required");
    expect(result.checkpoint.has_cursor).toBe(true);
    expect(JSON.stringify(result)).not.toContain("cursor_ciphertext");
    expect(JSON.stringify(result)).not.toContain("provider-cursor");
  });

  it("parses bounded page receipt history without exposing provider cursors or request IDs", () => {
    const result = parseErpReadSyncResult({
      ...complete,
      receipts: {
        records: [{
          pageNumber: 2,
          httpStatus: 200,
          hasNextCursor: false,
          recordsReceived: 2,
          counts: { created: 1, updated: 1, unchanged: 0, rejected: 0, conflicted: 0 },
          completed: true,
          committedVersion: 12,
          recordedAt: "2026-11-28T00:45:00Z",
          pendingWatermark: null,
          completedWatermark: "2026-11-28T00:45:00Z",
        }],
        total: 2,
        limit: 10,
        offset: 0,
        checkpointVersion: 12,
        hasCursor: false,
      },
      receipts_error: null,
    }, "customer_financial_documents");
    expect(result.receipts?.records[0]).toMatchObject({
      pageNumber: 2, recordsReceived: 2, counts: { created: 1, updated: 1 }, completed: true,
    });
    expect(JSON.stringify(result.receipts)).not.toMatch(/cursor_ciphertext|response_sha256|external_request_id/i);
  });

  it("rejects receipt counts that do not reconcile to received record totals", () => {
    expect(() => parseErpReadSyncResult({
      ...complete,
      receipts: {
        records: [{
          pageNumber: 1, httpStatus: 200, hasNextCursor: false, recordsReceived: 2,
          counts: { created: 1, updated: 0, unchanged: 0, rejected: 0, conflicted: 0 },
          completed: true, committedVersion: 1, recordedAt: "2026-11-28T00:45:00Z",
          pendingWatermark: null, completedWatermark: null,
        }],
        total: 1, limit: 10, offset: 0, checkpointVersion: 1, hasCursor: false,
      },
    }, "customer_financial_documents")).toThrow();
  });

  it("rejects malformed preview cursor metadata", () => {
    expect(() => parseErpReadSyncResult({
      ...complete,
      preview: { ...complete.preview, hasCursor: "false" },
    }, "customer_financial_documents")).toThrow();
  });

  it("rejects malformed counters, timestamps and checkpoint cursors", () => {
    expect(() => parseErpReadSyncResult({ ...complete, records_read: -1 }, "customer_financial_documents")).toThrow();
    expect(() => parseErpReadSyncResult({
      ...complete,
      counts: { ...complete.counts, created: 1.5 },
    }, "customer_financial_documents")).toThrow();
    expect(() => parseErpReadSyncResult({
      ...complete,
      checkpoint: { ...complete.checkpoint, has_cursor: "false" },
    }, "customer_financial_documents")).toThrow();
    expect(() => parseErpReadSyncResult({
      ...complete,
      checkpoint: { ...complete.checkpoint, completed_watermark: "not-a-time" },
    }, "customer_financial_documents")).toThrow();
  });

  it("invokes only the authenticated read-sync function with the selected bounded request", async () => {
    const productResult = {
      ...complete,
      preview: {
        ...complete.preview,
        records: [{
          externalId: "ERP-PRODUCT-001",
          sourceUpdatedAt: "2026-11-28T00:45:00Z",
          lastDisposition: "updated",
          lastDispositionReason: null,
          fields: { item_code: "000125", name: "منتج" },
        }],
      },
    };
    mocks.invoke.mockResolvedValueOnce({ data: productResult, error: null });
    const request = {
      provider: "onyx_pro" as const,
      object_type: "products" as const,
      company_external_id: "COMPANY-01",
      branch_external_id: "BRANCH-01",
      warehouse_external_id: null,
      currency_code: "YER",
      max_pages: 2,
      max_records: 500,
    };
    const parsed = await runErpReadSync(request);
    expect(parsed).toEqual(productResult);
    expect(parsed.preview?.records[0]).toMatchObject({ lastDispositionReason: null });
    expect(mocks.invoke).toHaveBeenCalledWith("erp-read-sync", { body: request });
  });

  it("sends bounded receipt-history pagination through a preview-only server read", async () => {
    mocks.invoke.mockResolvedValueOnce({ data: complete, error: null });
    const request = {
      provider: "onyx_pro" as const,
      object_type: "customer_financial_documents" as const,
      company_external_id: "COMPANY-01",
      branch_external_id: "BRANCH-01",
      max_pages: 2,
      max_records: 500,
      preview_only: true,
      preview_offset: 0,
      preview_limit: 20,
      receipts_offset: 10,
      receipts_limit: 5,
    };
    await expect(runErpReadSync(request)).resolves.toEqual(complete);
    expect(mocks.invoke).toHaveBeenCalledWith("erp-read-sync", { body: request });
  });

  it("sends bounded preview-only pagination through the existing authenticated function", async () => {
    mocks.invoke.mockResolvedValueOnce({ data: complete, error: null });
    const request = {
      provider: "onyx_pro" as const,
      object_type: "customer_financial_documents" as const,
      company_external_id: "COMPANY-01",
      branch_external_id: "BRANCH-01",
      max_pages: 2,
      max_records: 500,
      preview_only: true,
      preview_offset: 20,
      preview_limit: 10,
    };
    await expect(runErpReadSync(request)).resolves.toEqual(complete);
    expect(mocks.invoke).toHaveBeenCalledWith("erp-read-sync", { body: request });
  });

  it("rejects a staged preview that contains a field outside the server-approved projection", () => {
    expect(() => parseErpReadSyncResult({
      ...complete,
      preview: {
        records: [{
          externalId: "ERP-INVOICE-1001",
          sourceUpdatedAt: "2026-11-28T00:45:00Z",
          lastDisposition: "created",
          fields: { document_number: "INV-1001", supplier_cost: "1.00" },
        }],
        total: 1, limit: 20, offset: 0, checkpointVersion: 12, hasCursor: false,
        pendingWatermark: null, completedWatermark: "2026-11-28T00:45:00Z",
      },
    }, "customer_financial_documents")).toThrow();
  });

  it("exposes only the two approved staging disposition reasons on rejected or conflicted records", () => {
    const approved = parseErpReadSyncResult({
      ...complete,
      preview: {
        ...complete.preview,
        records: [{
          ...complete.preview.records[0],
          lastDisposition: "rejected",
          lastDispositionReason: "source_timestamp_older",
        }],
      },
    }, "customer_financial_documents");
    expect(approved.preview?.records[0].lastDispositionReason).toBe("source_timestamp_older");

    expect(() => parseErpReadSyncResult({
      ...complete,
      preview: {
        ...complete.preview,
        records: [{
          ...complete.preview.records[0],
          lastDisposition: "conflicted",
          lastDispositionReason: "provider_token_invalid",
        }],
      },
    }, "customer_financial_documents")).toThrow("سبب رفض أو تعارض سجل ERP غير معتمد.");

    expect(() => parseErpReadSyncResult({
      ...complete,
      preview: {
        ...complete.preview,
        records: [{
          ...complete.preview.records[0],
          lastDisposition: "created",
          lastDispositionReason: "source_timestamp_older",
        }],
      },
    }, "customer_financial_documents")).toThrow("سبب رفض أو تعارض سجل ERP غير معتمد.");
  });

  it("rejects unknown per-record disposition states", () => {
    expect(() => parseErpReadSyncResult({
      ...complete,
      preview: {
        ...complete.preview,
        records: [{
          externalId: "ERP-INVOICE-1001",
          sourceUpdatedAt: "2026-11-28T00:45:00Z",
          lastDisposition: "posting",
          fields: { document_number: "INV-1001" },
        }],
      },
    }, "customer_financial_documents")).toThrow();
  });

  it("accepts a successful sync when the separate preview read was unavailable", () => {
    const result = parseErpReadSyncResult({ ...complete, preview: null, preview_error: "ERP_STAGING_PREVIEW_FAILED" }, "customer_financial_documents");
    expect(result.status).toBe("complete");
    expect(result.preview).toBeNull();
    expect(result.preview_error).toBe("ERP_STAGING_PREVIEW_FAILED");
  });

  it("maps known provider readiness and tenant-scope failures to safe Arabic messages", () => {
    expect(mapErpReadSyncError("ERP_PROVIDER_NOT_ENABLED")).toContain("لم يثبت ترخيص");
    expect(mapErpReadSyncError("ERP_PROVIDER_SCOPE_NOT_ALLOWED")).toContain("غير معتمد");
    expect(mapErpReadSyncError("ERP_CHECKPOINT_CONFLICT")).toContain("تغيرت نقطة الاستئناف");
    expect(mapErpReadSyncError("UNRECOGNIZED_INTERNAL_CODE")).toContain("راجع سجل التكاملات");
    expect(mapErpReadSyncError(null)).toContain("تعذر الاتصال");
  });
});
