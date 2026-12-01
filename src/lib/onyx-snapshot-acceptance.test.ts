import { describe, expect, it } from "vitest";
import {
  getOnyxSnapshotApplicationBlockedMessage,
  isOnyxSnapshotApplicationEnabled,
  PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
} from "./onyx-snapshot-acceptance";

describe("Onyx snapshot application gates", () => {
  it("fails closed for product snapshots until the safe server upsert exists", () => {
    expect(isOnyxSnapshotApplicationEnabled("products")).toBe(false);
    expect(getOnyxSnapshotApplicationBlockedMessage("products")).toBe(
      PRODUCT_SNAPSHOT_APPLICATION_BLOCKED_MESSAGE,
    );
  });

  it("keeps approved customer and product-unit application paths available", () => {
    expect(isOnyxSnapshotApplicationEnabled("customers")).toBe(true);
    expect(isOnyxSnapshotApplicationEnabled("product_units")).toBe(true);
    expect(getOnyxSnapshotApplicationBlockedMessage("customers")).toBeNull();
    expect(getOnyxSnapshotApplicationBlockedMessage("product_units")).toBeNull();
  });

  it("does not block the inventory snapshot reconciliation kind", () => {
    expect(isOnyxSnapshotApplicationEnabled("inventory")).toBe(true);
  });
});
