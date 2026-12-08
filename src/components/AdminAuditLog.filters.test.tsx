// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  getCurrentTenantScope: vi.fn(),
  from: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ useAuth: mocks.useAuth }));
vi.mock("@/lib/supabase", () => ({
  getCurrentTenantScope: mocks.getCurrentTenantScope,
  supabase: { from: mocks.from },
}));
vi.mock("@/components/AdminPages", () => ({
  AdminPage: ({ children, toolbar, note }: {
    children: React.ReactNode; toolbar: React.ReactNode; note: string;
  }) => <main><output>{note}</output>{toolbar}{children}</main>,
  Button: ({ children, variant: _variant, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }) =>
    <button {...props}>{children}</button>,
  Empty: ({ text }: { text: string }) => <p role="status">{text}</p>,
  ErrorBox: ({ message }: { message: string }) => <p role="alert">{message}</p>,
  Loading: () => <p role="status">جارٍ التحميل</p>,
  TableWrap: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import { AdminAuditLog } from "@/components/AdminAuditLog";

function createQuery(data: unknown[] = [], count = 0) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    gte: vi.fn(),
    lt: vi.fn(),
    order: vi.fn(),
    range: vi.fn(),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.gte.mockReturnValue(query);
  query.lt.mockReturnValue(query);
  query.order.mockReturnValue(query);
  query.range.mockResolvedValue({ data, error: null, count });
  return query;
}

describe("AdminAuditLog server filters", () => {
  let query: ReturnType<typeof createQuery>;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({ user: { roles: ["admin"] } });
    mocks.getCurrentTenantScope.mockResolvedValue({ organizationId: "org-current" });
    query = createQuery([], 401);
    mocks.from.mockReturnValue(query);
  });

  afterEach(() => cleanup());

  it("applies action and whole-day date filters to the tenant-scoped server query and recalculates page count", async () => {
    render(<AdminAuditLog />);

    await waitFor(() => expect(query.range).toHaveBeenCalledWith(0, 199));
    expect(mocks.from).toHaveBeenCalledWith("audit_logs");
    expect(query.eq).toHaveBeenCalledWith("organization_id", "org-current");
    expect(screen.getByText(/إجمالي السجلات في المؤسسة: ٤٠١/)).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "صفحة سجل التدقيق" })).toHaveTextContent("صفحة 1 من 3");

    fireEvent.change(screen.getByLabelText("نوع الإجراء — على كامل السجل"), {
      target: { value: "catalog.category_renamed" },
    });
    fireEvent.change(screen.getByLabelText("من تاريخ"), { target: { value: "2026-12-01" } });
    fireEvent.change(screen.getByLabelText("إلى تاريخ"), { target: { value: "2026-12-08" } });

    await waitFor(() => expect(query.eq).toHaveBeenCalledWith("action", "catalog.category_renamed"));
    await waitFor(() => expect(query.gte).toHaveBeenCalledWith(
      "created_at", new Date(2026, 11, 1, 0, 0, 0, 0).toISOString(),
    ));
    await waitFor(() => expect(query.lt).toHaveBeenCalledWith(
      "created_at", new Date(2026, 11, 9, 0, 0, 0, 0).toISOString(),
    ));
  });

  it("does not query audit data for a staff-only session", async () => {
    mocks.useAuth.mockReturnValue({ user: { roles: ["staff"] } });
    render(<AdminAuditLog />);
    expect(await screen.findByRole("alert")).toHaveTextContent("سجل التدقيق متاح للمدير ومدير النظام فقط");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("prevents an invalid date range from reaching the database", async () => {
    render(<AdminAuditLog />);
    await waitFor(() => expect(query.range).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText("من تاريخ"), { target: { value: "2026-12-09" } });
    fireEvent.change(screen.getByLabelText("إلى تاريخ"), { target: { value: "2026-12-08" } });

    expect(await screen.findByRole("alert")).toHaveTextContent("تاريخ البداية لا يمكن أن يأتي بعد تاريخ النهاية.");
    expect(query.range).toHaveBeenCalledTimes(1);
  });
});
