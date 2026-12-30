import { describe, expect, it } from "vitest";
import { claimAdminOrderNotification, readAdminOrderInsert } from "./admin-order-events";

describe("admin order realtime alerts", () => {
  const organizationId = "org-alert-test";

  it("accepts only a real INSERT for an actionable order in the active organization", () => {
    expect(
      readAdminOrderInsert(
        {
          schema: "public",
          table: "orders",
          eventType: "INSERT",
          new: {
            id: "order-alert-101",
            organization_id: organizationId,
            status: "pending",
            order_code: "ORD-101",
            order_number: 101,
          },
        },
        organizationId,
      ),
    ).toEqual({ id: "order-alert-101", code: "ORD-101", number: "101" });
  });

  it("ignores polling, other tables, updates, other tenants and non-actionable states", () => {
    expect(readAdminOrderInsert({ source: "polling" }, organizationId)).toBeNull();
    expect(
      readAdminOrderInsert(
        { schema: "public", table: "notifications", eventType: "INSERT", new: { id: "n1" } },
        organizationId,
      ),
    ).toBeNull();
    expect(
      readAdminOrderInsert(
        { schema: "public", table: "orders", eventType: "UPDATE", new: { id: "o1" } },
        organizationId,
      ),
    ).toBeNull();
    expect(
      readAdminOrderInsert(
        {
          schema: "public",
          table: "orders",
          eventType: "INSERT",
          new: { id: "other-tenant-order", organization_id: "org-other", status: "pending" },
        },
        organizationId,
      ),
    ).toBeNull();
    expect(
      readAdminOrderInsert(
        {
          schema: "public",
          table: "orders",
          eventType: "INSERT",
          new: { id: "draft-order", organization_id: organizationId, status: "draft" },
        },
        organizationId,
      ),
    ).toBeNull();
  });

  it("claims each organization/order pair only once during the deduplication window", () => {
    const now = 2_000_100_000_000;
    expect(claimAdminOrderNotification(organizationId, "order-102", now)).toBe(true);
    expect(claimAdminOrderNotification(organizationId, "order-102", now + 1_000)).toBe(false);
    expect(claimAdminOrderNotification("org-another", "order-102", now + 1_000)).toBe(true);
  });

  it("allows a fresh alert after five minutes", () => {
    const now = 2_000_200_000_000;
    expect(claimAdminOrderNotification(organizationId, "order-103", now)).toBe(true);
    expect(claimAdminOrderNotification(organizationId, "order-103", now + 5 * 60 * 1000)).toBe(true);
  });

  it("rejects empty tenant or order identifiers", () => {
    expect(claimAdminOrderNotification("", "order-104")).toBe(false);
    expect(claimAdminOrderNotification(organizationId, "  ")).toBe(false);
  });
});
