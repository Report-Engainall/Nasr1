import { describe, expect, it } from "vitest";
import {
  filterAdminAuditLogByLocalDateRange,
  resolveAdminAuditLogLocalDateRangeBounds,
} from "@/lib/admin-audit-log-filters";

describe("admin audit log local date range", () => {
  const dayStart = new Date(2026, 11, 8);
  const nextDayStart = new Date(2026, 11, 9);
  const previousDay = new Date(2026, 11, 7, 23, 59, 59, 999);
  const finalMillisecond = new Date(nextDayStart.getTime() - 1);
  const rows = [
    { id: "before", created_at: previousDay.toISOString() },
    { id: "start", created_at: dayStart.toISOString() },
    { id: "inside", created_at: new Date(2026, 11, 8, 12, 30).toISOString() },
    { id: "end", created_at: finalMillisecond.toISOString() },
    { id: "after", created_at: nextDayStart.toISOString() },
  ];

  it("includes both calendar-day boundaries and excludes adjacent days", () => {
    expect(filterAdminAuditLogByLocalDateRange(rows, "2026-12-08", "2026-12-08").map((row) => row.id))
      .toEqual(["start", "inside", "end"]);
  });

  it("supports an open start or end bound", () => {
    expect(filterAdminAuditLogByLocalDateRange(rows, "2026-12-08", "").map((row) => row.id))
      .toEqual(["start", "inside", "end", "after"]);
    expect(filterAdminAuditLogByLocalDateRange(rows, "", "2026-12-08").map((row) => row.id))
      .toEqual(["before", "start", "inside", "end"]);
  });

  it("resolves inclusive local dates to a half-open server-query interval", () => {
    const bounds = resolveAdminAuditLogLocalDateRangeBounds("2026-12-08", "2026-12-08");
    expect(bounds).not.toBeNull();
    expect(bounds?.fromInclusive).toBe(new Date(2026, 11, 8).toISOString());
    expect(bounds?.toExclusive).toBe(new Date(2026, 11, 9).toISOString());
  });

  it("supports open-ended server query bounds and rejects impossible or reversed ranges", () => {
    expect(resolveAdminAuditLogLocalDateRangeBounds("2026-12-08", "")).toEqual({
      fromInclusive: new Date(2026, 11, 8).toISOString(),
      toExclusive: null,
    });
    expect(resolveAdminAuditLogLocalDateRangeBounds("", "2026-12-08")).toEqual({
      fromInclusive: null,
      toExclusive: new Date(2026, 11, 9).toISOString(),
    });
    expect(resolveAdminAuditLogLocalDateRangeBounds("2026-02-30", "")).toBeNull();
    expect(resolveAdminAuditLogLocalDateRangeBounds("2026-12-09", "2026-12-08")).toBeNull();
  });

  it("returns the original rows when no date range is selected", () => {
    expect(filterAdminAuditLogByLocalDateRange(rows, "", "")).toEqual(rows);
  });

  it("fails closed for impossible dates, malformed values and reversed ranges", () => {
    expect(filterAdminAuditLogByLocalDateRange(rows, "2026-02-30", "")).toEqual([]);
    expect(filterAdminAuditLogByLocalDateRange(rows, "not-a-date", "")).toEqual([]);
    expect(filterAdminAuditLogByLocalDateRange(rows, "2026-12-09", "2026-12-08")).toEqual([]);
    expect(filterAdminAuditLogByLocalDateRange([{ created_at: "not-a-timestamp" }], "2026-12-08", ""))
      .toEqual([]);
  });
});
