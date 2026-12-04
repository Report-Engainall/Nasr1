import { describe, expect, it } from "vitest";
import {
  getOnyxSnapshotApplicationBlockedMessage,
  isOnyxSnapshotApplicationEnabled,
  isOnyxSnapshotReadyForApplication,
  PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
  SUPPLIER_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
} from "./onyx-snapshot-acceptance";

describe("Onyx staged snapshot application readiness", () => {
  it("allows completed ProductUnits snapshots with a persisted snapshot id", () => {
    expect(isOnyxSnapshotReadyForApplication("product_units", "completed", "snapshot-1")).toBe(true);
  });

  it("allows ProductUnits warning snapshots for the server review/apply workflow", () => {
    expect(isOnyxSnapshotReadyForApplication("product_units", "completed_with_warnings", "snapshot-1")).toBe(true);
  });

  it("keeps StockBalances warning snapshots out of the reconciliation path", () => {
    expect(isOnyxSnapshotReadyForApplication("inventory", "completed_with_warnings", "snapshot-1")).toBe(false);
  });

  it("rejects a completion status without a persisted snapshot id", () => {
    expect(isOnyxSnapshotReadyForApplication("product_units", "completed_with_warnings", null)).toBe(false);
  });
});

describe("Onyx snapshot application gates", () => {
  it("fails closed for product snapshots until the safe server upsert exists", () => {
    expect(isOnyxSnapshotApplicationEnabled("products")).toBe(false);
    expect(getOnyxSnapshotApplicationBlockedMessage("products")).toBe(
      PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
    );
  });

  it("keeps approved customer and product-unit application paths available while supplier activation awaits its database migration", () => {
    expect(isOnyxSnapshotApplicationEnabled("customers")).toBe(true);
    expect(isOnyxSnapshotApplicationEnabled("suppliers")).toBe(false);
    expect(isOnyxSnapshotApplicationEnabled("product_units")).toBe(true);
    expect(getOnyxSnapshotApplicationBlockedMessage("customers")).toBeNull();
    expect(getOnyxSnapshotApplicationBlockedMessage("suppliers")).toBe(
      SUPPLIER_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
    );
    expect(getOnyxSnapshotApplicationBlockedMessage("product_units")).toBeNull();
  });

  it("does not block the inventory snapshot reconciliation kind", () => {
    expect(isOnyxSnapshotApplicationEnabled("inventory")).toBe(true);
  });
});
