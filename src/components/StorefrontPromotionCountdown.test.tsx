// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StorefrontPromotionCountdown } from "./StorefrontPromotionCountdown";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("StorefrontPromotionCountdown", () => {
  it("counts down to the exclusive boundary after an inclusive date-only end date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T12:00:00.000Z"));
    render(<StorefrontPromotionCountdown endDate="2026-12-31" />);

    expect(screen.getByTestId("storefront-promotion-countdown")).toHaveTextContent("ينتهي العرض خلال 12ي 00:00:00");

    act(() => {
      vi.setSystemTime(new Date("2027-01-01T00:00:00.000Z"));
      vi.advanceTimersByTime(1000);
    });

    const countdown = screen.getByTestId("storefront-promotion-countdown");
    expect(countdown).toHaveAttribute("data-expired", "true");
    expect(countdown).toHaveTextContent("انتهى وقت الحملة");
  });

  it("uses an exact timestamp boundary without adding an extra day", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T11:59:59.000Z"));
    render(<StorefrontPromotionCountdown endDate="2026-12-31T12:00:00.000Z" />);

    expect(screen.getByTestId("storefront-promotion-countdown")).toHaveTextContent("ينتهي العرض خلال 00:00:01");

    act(() => {
      vi.setSystemTime(new Date("2026-12-31T12:00:00.000Z"));
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId("storefront-promotion-countdown")).toHaveAttribute("data-expired", "true");
  });

  it("does not display a fabricated countdown for an invalid end date", () => {
    vi.useFakeTimers();
    render(<StorefrontPromotionCountdown endDate="2026-02-30" />);
    expect(screen.queryByTestId("storefront-promotion-countdown")).not.toBeInTheDocument();
  });
});
