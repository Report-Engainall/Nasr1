import { describe, expect, it } from "vitest";
import { formatPromotionCountdown, promotionEndTimestamp } from "./storefront-promotion-countdown";

describe("promotionEndTimestamp", () => {
  it("keeps a date-only campaign valid through the full recorded end date", () => {
    const expiry = promotionEndTimestamp("2026-12-31");
    expect(expiry).toBe(Date.parse("2027-01-01T00:00:00.000Z"));
    expect(expiry! - Date.parse("2026-12-31T23:59:59.999Z")).toBe(1);
  });

  it("does not extend a timestamp end date beyond its exact instant", () => {
    const expiry = promotionEndTimestamp("2026-12-31T12:00:00.000Z");
    expect(expiry).toBe(Date.parse("2026-12-31T12:00:00.000Z"));
  });

  it("fails closed for missing and invalid dates, including normalized calendar dates", () => {
    expect(promotionEndTimestamp(null)).toBeNull();
    expect(promotionEndTimestamp("")).toBeNull();
    expect(promotionEndTimestamp("not-a-date")).toBeNull();
    expect(promotionEndTimestamp("2026-02-30")).toBeNull();
  });
});

describe("formatPromotionCountdown", () => {
  it("formats days, hours, minutes and seconds without losing day counts", () => {
    expect(formatPromotionCountdown(2 * 86_400_000 + 3_723_000)).toBe("2ي 01:02:03");
    expect(formatPromotionCountdown(3_723_000)).toBe("01:02:03");
  });

  it("marks an elapsed campaign as ended", () => {
    expect(formatPromotionCountdown(0)).toBe("انتهى");
    expect(formatPromotionCountdown(-1)).toBe("انتهى");
  });
});
