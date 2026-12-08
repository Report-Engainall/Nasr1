import { describe, expect, it } from "vitest";
import { buildAdminAuditLogDateBounds } from "@/lib/admin-audit-log-filters";

describe("buildAdminAuditLogDateBounds", () => {
  it("includes the full local calendar end date with an exclusive next-day bound", () => {
    const bounds = buildAdminAuditLogDateBounds("2026-12-01", "2026-12-08");
    expect(bounds.fromInclusive).toBe(new Date(2026, 11, 1, 0, 0, 0, 0).toISOString());
    expect(bounds.toExclusive).toBe(new Date(2026, 11, 9, 0, 0, 0, 0).toISOString());
  });

  it("supports either date bound independently", () => {
    expect(buildAdminAuditLogDateBounds("2026-12-01", "")).toEqual({
      fromInclusive: new Date(2026, 11, 1, 0, 0, 0, 0).toISOString(),
      toExclusive: null,
    });
    expect(buildAdminAuditLogDateBounds("", "2026-12-08")).toEqual({
      fromInclusive: null,
      toExclusive: new Date(2026, 11, 9, 0, 0, 0, 0).toISOString(),
    });
  });

  it.each(["2026-02-29", "2026-13-01", "08-12-2026"])("rejects invalid calendar date %s", (value) => {
    expect(() => buildAdminAuditLogDateBounds(value, "")).toThrow(RangeError);
  });

  it("rejects a start date after the selected end date", () => {
    expect(() => buildAdminAuditLogDateBounds("2026-12-09", "2026-12-08"))
      .toThrow("تاريخ البداية لا يمكن أن يأتي بعد تاريخ النهاية.");
  });
});
