// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  getCurrentTenantScope: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  gte: vi.fn(),
  lt: vi.fn(),
  order: vi.fn(),
  range: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({
  supabase: { from: mocks.from },
  getCurrentTenantScope: mocks.getCurrentTenantScope,
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: { roles: ["admin"] } }),
}));

vi.mock("@/components/AdminPages", () => ({
  AdminPage: (props: { children?: ReactNode; toolbar?: ReactNode; note?: string; title?: string }) => (
    <main>
      <h1>{props.title}</h1>
      <p>{props.note}</p>
      <div>{props.toolbar}</div>
      {props.children}
    </main>
  ),
  Button: (props: { children?: ReactNode; onClick?: () => void; disabled?: boolean }) => (
    <button type="button" onClick={props.onClick} disabled={props.disabled}>{props.children}</button>
  ),
  Empty: (props: { text: string }) => <p>{props.text}</p>,
  ErrorBox: (props: { message: string }) => <p role="alert">{props.message}</p>,
  Loading: () => <p>جارٍ التحميل</p>,
  TableWrap: (props: { children?: ReactNode }) => <div>{props.children}</div>,
}));

import { AdminAuditLog } from "@/components/AdminAuditLog";

const auditRow = {
  id: "row-0001",
  actor_id: "actor-0001",
  action: "pricing_rule.updated",
  entity_type: "pricing_rule",
  entity_id: "entity-0001",
  created_at: "2026-12-08T08:30:00.000Z",
};

function configureQuery() {
  const query = {
    select: mocks.select,
    eq: mocks.eq,
    gte: mocks.gte,
    lt: mocks.lt,
    order: mocks.order,
    range: mocks.range,
  };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.eq.mockReturnValue(query);
  mocks.gte.mockReturnValue(query);
  mocks.lt.mockReturnValue(query);
  mocks.order.mockReturnValue(query);
  mocks.range.mockResolvedValue({ data: [auditRow], error: null, count: 1 });
}

describe("AdminAuditLog full date-range server query", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    configureQuery();
    mocks.getCurrentTenantScope.mockResolvedValue({ organizationId: "org-001" });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("applies inclusive local date bounds before server pagination and reports the scoped exact count", async () => {
    render(<AdminAuditLog />);

    await waitFor(() => expect(mocks.range).toHaveBeenCalled());
    expect(mocks.from).toHaveBeenCalledWith("audit_logs");
    expect(mocks.eq).toHaveBeenCalledWith("organization_id", "org-001");
    expect(mocks.gte).not.toHaveBeenCalled();
    expect(mocks.lt).not.toHaveBeenCalled();

    const from = screen.getByLabelText("من تاريخ سجل التدقيق");
    const to = screen.getByLabelText("إلى تاريخ سجل التدقيق");
    fireEvent.change(from, { target: { value: "2026-12-08" } });
    fireEvent.change(to, { target: { value: "2026-12-09" } });

    const expectedStart = new Date(2026, 11, 8).toISOString();
    const expectedEnd = new Date(2026, 11, 10).toISOString();
    await waitFor(() => expect(mocks.gte).toHaveBeenCalledWith("created_at", expectedStart));
    await waitFor(() => expect(mocks.lt).toHaveBeenCalledWith("created_at", expectedEnd));
    await waitFor(() => expect(screen.getByText(/إجمالي السجلات داخل النطاق الزمني المحدد: 1/)).toBeInTheDocument());
    expect(mocks.range).toHaveBeenLastCalledWith(0, 199);
  });

  it("applies the action filter to the full tenant query before pagination", async () => {
    render(<AdminAuditLog />);
    await waitFor(() => expect(mocks.range).toHaveBeenCalledTimes(1));
    mocks.eq.mockClear();
    mocks.range.mockClear();

    fireEvent.change(screen.getByLabelText("نوع الإجراء"), {
      target: { value: "pricing_rule.updated" },
    });

    await waitFor(() => expect(mocks.eq).toHaveBeenCalledWith("action", "pricing_rule.updated"));
    await waitFor(() => expect(mocks.range).toHaveBeenCalledWith(0, 199));
    expect(screen.getByRole("option", { name: "إعادة تسمية تصنيف" })).toBeInTheDocument();
    expect(screen.getByText(/إجمالي السجلات المطابقة لنوع الإجراء: 1/)).toBeInTheDocument();
  });

  it("does not query when the selected local date interval is reversed", async () => {
    render(<AdminAuditLog />);
    await waitFor(() => expect(mocks.range).toHaveBeenCalledTimes(1));
    mocks.range.mockClear();

    fireEvent.change(screen.getByLabelText("من تاريخ سجل التدقيق"), {
      target: { value: "2026-12-10" },
    });
    fireEvent.change(screen.getByLabelText("إلى تاريخ سجل التدقيق"), {
      target: { value: "2026-12-08" },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("تاريخ البداية يجب ألا يتجاوز تاريخ النهاية");
    expect(screen.getByText("نطاق التاريخ غير صالح؛ صحح تاريخ البداية والنهاية.")).toBeInTheDocument();
    expect(screen.queryByText(/إجمالي السجلات داخل النطاق الزمني المحدد: 0/)).not.toBeInTheDocument();
    expect(mocks.range).not.toHaveBeenCalled();
  });
});
