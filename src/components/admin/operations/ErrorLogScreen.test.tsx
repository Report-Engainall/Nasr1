// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  transition: vi.fn(),
}));

vi.mock("@/lib/runtime-error-events", () => ({
  fetchAdminRuntimeErrorEvents: mocks.fetch,
  transitionAdminRuntimeErrorEvent: mocks.transition,
}));

import { ErrorLogScreen } from "@/components/admin/operations/ErrorLogScreen";

const eventId = "10000000-0000-4000-8000-000000000001";
const now = "2026-12-09T00:00:00.000Z";

function makeEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: eventId,
    error_kind: "type_error",
    http_status: 500,
    boundary: "window_error",
    source: "browser",
    status: "open",
    occurrence_count: 2,
    created_at: now,
    last_seen_at: now,
    acknowledged_at: null,
    resolved_at: null,
    ...overrides,
  };
}

function snapshot(items: ReturnType<typeof makeEvent>[], total: number, offset = 0) {
  return { items, total, limit: 50, offset, read_at: now };
}

describe("persistent admin runtime error triage screen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.fetch.mockResolvedValue(snapshot([makeEvent()], 1));
    mocks.transition.mockImplementation(async (id: string, status: string) => ({
      event_id: id,
      status,
      changed: true,
    }));
  });

  afterEach(() => cleanup());

  it("renders only the server-backed privacy-minimized projection", async () => {
    render(<ErrorLogScreen />);

    expect(await screen.findByText("خطأ نوع")).toBeInTheDocument();
    expect(screen.getByText("خطأ نافذة المتصفح")).toBeInTheDocument();
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(mocks.fetch).toHaveBeenCalledWith({ status: "open", limit: 50, offset: 0 });
    expect(screen.queryByText("TypeError")).not.toBeInTheDocument();
    expect(screen.queryByText("customer-secret")).not.toBeInTheDocument();
  });

  it("uses server pagination and applies a status filter from the first page", async () => {
    const olderEvent = makeEvent({
      id: "20000000-0000-4000-8000-000000000002",
      error_kind: "reference_error",
      http_status: null,
    });
    mocks.fetch.mockImplementation(({ status, offset }: { status: string | null; offset: number }) => {
      if (status === "resolved") {
        return Promise.resolve(snapshot([makeEvent({ status: "resolved", acknowledged_at: now, resolved_at: now })], 1));
      }
      return Promise.resolve(snapshot(offset === 50 ? [olderEvent] : [makeEvent()], 51, offset));
    });
    render(<ErrorLogScreen />);

    expect(await screen.findByText("خطأ نوع")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "التالي" }));
    await waitFor(() => expect(mocks.fetch).toHaveBeenLastCalledWith({
      status: "open", limit: 50, offset: 50,
    }));
    expect(await screen.findByText("مرجع غير معروف")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("حالة المعالجة"), { target: { value: "resolved" } });
    await waitFor(() => expect(mocks.fetch).toHaveBeenLastCalledWith({
      status: "resolved", limit: 50, offset: 0,
    }));
    expect(await screen.findByText("تم الحل")).toBeInTheDocument();
  });

  it("does not expose backend permission or data-source errors", async () => {
    const privateFailure = "permission denied: tenant internal details";
    mocks.fetch.mockRejectedValue(new Error(privateFailure));
    render(<ErrorLogScreen />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("تعذر قراءة سجل الأخطاء");
    expect(alert).not.toHaveTextContent(privateFailure);
    expect(screen.queryByText("لا توجد سجلات ضمن الحالة المحددة")).not.toBeInTheDocument();
  });

  it("shows an empty state only after the source confirms zero rows", async () => {
    mocks.fetch.mockResolvedValue(snapshot([], 0));
    render(<ErrorLogScreen />);

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("لا توجد سجلات ضمن الحالة المحددة"));
  });

  it("moves an event through acknowledged and resolved only after server confirmation", async () => {
    mocks.fetch
      .mockResolvedValueOnce(snapshot([makeEvent()], 1))
      .mockResolvedValueOnce(snapshot([makeEvent({ status: "acknowledged", acknowledged_at: now })], 1))
      .mockResolvedValueOnce(snapshot([makeEvent({ status: "resolved", acknowledged_at: now, resolved_at: now })], 1));
    render(<ErrorLogScreen />);

    fireEvent.click(await screen.findByRole("button", { name: /إقرار الخطأ/ }));
    await waitFor(() => expect(mocks.transition).toHaveBeenCalledWith(eventId, "acknowledged"));
    expect(await screen.findByText("تم الإقرار")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /حل الخطأ/ }));
    await waitFor(() => expect(mocks.transition).toHaveBeenLastCalledWith(eventId, "resolved"));
    expect(await screen.findByText("تم الحل")).toBeInTheDocument();
  });

  it("keeps the displayed status unchanged when a transition is rejected", async () => {
    mocks.transition.mockRejectedValueOnce(new Error("private transition failure"));
    render(<ErrorLogScreen />);

    fireEvent.click(await screen.findByRole("button", { name: /إقرار الخطأ/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("تعذر حفظ إجراء المعالجة");
    expect(screen.getByText("مفتوح")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /إقرار الخطأ/ })).toBeEnabled();
    expect(screen.queryByText("private transition failure")).not.toBeInTheDocument();
  });
});
