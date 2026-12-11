import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAllMyCustomerServiceCasesForExport } from "./customer-service-portal";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("./supabase", () => ({ supabase: { rpc: mocks.rpc } }));

const customerId = "a0000000-0000-4000-8000-000000000100";

function caseRow(index: number) {
  const createdAt = new Date(Date.UTC(2026, 11, 10, 0, 0, 0) - index * 1000).toISOString();
  return {
    id: "b0000000-0000-4000-8000-" + String(index + 1).padStart(12, "0"),
    case_code: "SRV-2026-" + String(index + 1).padStart(4, "0"),
    case_type: "inquiry",
    subject: "متابعة طلب " + index,
    description: "تفاصيل الحالة " + index,
    priority: "medium",
    status: "open",
    created_at: createdAt,
    updated_at: createdAt,
    response_due_at: "2026-12-12T00:00:00.000Z",
    resolution_due_at: "2026-12-15T00:00:00.000Z",
    first_response_at: null,
    resolved_at: null,
    closed_at: null,
    can_reply: true,
    messages: [],
  };
}

function page(rows: ReturnType<typeof caseRow>[], totalCount: number, hasMore: boolean) {
  const last = rows[rows.length - 1];
  return {
    as_of: "2026-12-11T00:00:00.000Z",
    total_count: totalCount,
    page_size: 50,
    has_more: hasMore,
    next_cursor: hasMore && last ? { created_at: last.created_at, id: last.id } : null,
    side_effects: "NONE",
    cases: rows,
  };
}

function context(canRead = true) {
  return {
    customer_id: customerId,
    company_name: "شركة الاختبار",
    can_read: canRead,
    can_reply: true,
    can_create: true,
  };
}

beforeEach(() => mocks.rpc.mockReset());

describe("fetchAllMyCustomerServiceCasesForExport", () => {
  it("reads all filtered cursor pages and revalidates the same customer before returning", async () => {
    const firstRows = Array.from({ length: 50 }, (_, index) => caseRow(index));
    const lastRows = [caseRow(50)];
    mocks.rpc.mockImplementation(async (name: string, args?: Record<string, unknown>) => {
      if (name === "get_my_customer_service_portal_context") return { data: context(), error: null };
      if (name !== "get_my_customer_service_cases_page") throw new Error("unexpected RPC " + name);
      if (args?.p_after_id === null) {
        return { data: page(firstRows, 51, true), error: null };
      }
      return { data: page(lastRows, 51, false), error: null };
    });

    const result = await fetchAllMyCustomerServiceCasesForExport({
      search: "طلب  ",
      status: "open",
      caseType: "inquiry",
    });

    expect(result.cases).toHaveLength(51);
    expect(result.cases[0].caseCode).toBe("SRV-2026-0001");
    expect(result.cases[50].caseCode).toBe("SRV-2026-0051");
    expect(mocks.rpc).toHaveBeenCalledTimes(4);
    const pageCalls = mocks.rpc.mock.calls.filter(([name]) => name === "get_my_customer_service_cases_page");
    expect(pageCalls).toHaveLength(2);
    expect(pageCalls[0][1]).toMatchObject({
      p_after_created_at: null,
      p_after_id: null,
      p_limit: 50,
      p_search: "طلب",
      p_status: "open",
      p_case_type: "inquiry",
    });
    expect(pageCalls[1][1]).toMatchObject({
      p_after_created_at: firstRows[49].created_at,
      p_after_id: firstRows[49].id,
      p_search: "طلب",
      p_status: "open",
      p_case_type: "inquiry",
    });
  });

  it("fails closed before paging when the active account cannot read service cases", async () => {
    mocks.rpc.mockResolvedValue({ data: context(false), error: null });
    await expect(fetchAllMyCustomerServiceCasesForExport()).rejects.toThrow(/لا تملك صلاحية تصدير/);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });

  it("does not return a partial file source when the total changes between cursor pages", async () => {
    const firstRows = Array.from({ length: 50 }, (_, index) => caseRow(index));
    mocks.rpc.mockImplementation(async (name: string, args?: Record<string, unknown>) => {
      if (name === "get_my_customer_service_portal_context") return { data: context(), error: null };
      if (args?.p_after_id === null) return { data: page(firstRows, 51, true), error: null };
      return { data: page([caseRow(50)], 52, false), error: null };
    });
    await expect(fetchAllMyCustomerServiceCasesForExport()).rejects.toThrow(/تغير عدد الحالات/);
    expect(mocks.rpc.mock.calls.filter(([name]) => name === "get_my_customer_service_portal_context")).toHaveLength(1);
  });
});
