// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isAdminOrderSoundEnabled,
  playAdminNewOrderChime,
  setAdminOrderSoundEnabled,
} from "./admin-order-sound";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("admin order sound preference", () => {
  it("is disabled by default and remains local to the browser", () => {
    expect(isAdminOrderSoundEnabled()).toBe(false);
    expect(localStorage.getItem("nasr1_admin_order_sound_enabled")).toBeNull();
  });

  it("persists explicit enable and disable choices", () => {
    setAdminOrderSoundEnabled(true);
    expect(isAdminOrderSoundEnabled()).toBe(true);
    setAdminOrderSoundEnabled(false);
    expect(isAdminOrderSoundEnabled()).toBe(false);
  });

  it("does not create audio or play a chime while disabled", () => {
    const AudioContextMock = vi.fn();
    vi.stubGlobal("AudioContext", AudioContextMock);
    playAdminNewOrderChime();
    expect(AudioContextMock).not.toHaveBeenCalled();
  });

  it("plays the two short tones only after the staff preference is enabled", () => {
    const oscillator = {
      type: "sine",
      frequency: { value: 0 },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    const gain = {
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    };
    const context = {
      state: "running",
      currentTime: 3,
      destination: {},
      createOscillator: vi.fn(() => ({ ...oscillator, frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() })),
      createGain: vi.fn(() => ({ gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() })),
      resume: vi.fn().mockResolvedValue(undefined),
    };
    const AudioContextMock = vi.fn(function () { return context; });
    vi.stubGlobal("AudioContext", AudioContextMock);

    setAdminOrderSoundEnabled(true);
    playAdminNewOrderChime();

    expect(AudioContextMock).toHaveBeenCalledTimes(1);
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
    expect(context.createGain).toHaveBeenCalledTimes(2);
  });
});
