// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  enabled: false,
  setEnabled: vi.fn((value: boolean) => { mocks.enabled = value; }),
  isEnabled: vi.fn(() => mocks.enabled),
}));

vi.mock("@/lib/admin-order-sound", () => ({
  isAdminOrderSoundEnabled: mocks.isEnabled,
  setAdminOrderSoundEnabled: mocks.setEnabled,
}));

import { AdminOrderSoundControl } from "./AdminOrderSoundControl";

afterEach(() => {
  cleanup();
  mocks.enabled = false;
  mocks.setEnabled.mockClear();
  mocks.isEnabled.mockClear();
});

describe("AdminOrderSoundControl", () => {
  it("starts disabled and exposes an explicit opt-in action", () => {
    render(<AdminOrderSoundControl />);
    const button = screen.getByRole("button", { name: "تفعيل التنبيه الصوتي للطلبات الجديدة" });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles the saved preference and exposes the resulting state", () => {
    render(<AdminOrderSoundControl />);
    fireEvent.click(screen.getByRole("button", { name: "تفعيل التنبيه الصوتي للطلبات الجديدة" }));
    expect(mocks.setEnabled).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "إيقاف التنبيه الصوتي للطلبات الجديدة" }))
      .toHaveAttribute("aria-pressed", "true");
  });
});
