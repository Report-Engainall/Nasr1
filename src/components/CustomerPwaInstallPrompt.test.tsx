// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CustomerPwaInstallPrompt } from "./CustomerPwaInstallPrompt";

function installEvent(outcome: "accepted" | "dismissed" = "accepted") {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as Event & {
    prompt: ReturnType<typeof vi.fn>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
  };
  event.prompt = vi.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

let originalUserAgent: PropertyDescriptor | undefined;
let originalStandalone: PropertyDescriptor | undefined;
let originalMatchMedia: PropertyDescriptor | undefined;

beforeEach(() => {
  localStorage.clear();
  originalUserAgent = Object.getOwnPropertyDescriptor(navigator, "userAgent");
  originalStandalone = Object.getOwnPropertyDescriptor(navigator, "standalone");
  originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Mozilla/5.0 Chrome/130" });
  Object.defineProperty(navigator, "standalone", { configurable: true, value: false });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })),
  });
});

afterEach(() => {
  cleanup();
  if (originalUserAgent) Object.defineProperty(navigator, "userAgent", originalUserAgent);
  if (originalStandalone) Object.defineProperty(navigator, "standalone", originalStandalone);
  else Reflect.deleteProperty(navigator, "standalone");
  if (originalMatchMedia) Object.defineProperty(window, "matchMedia", originalMatchMedia);
  else Reflect.deleteProperty(window, "matchMedia");
  vi.unstubAllGlobals();
});

describe("CustomerPwaInstallPrompt", () => {
  it("does not interrupt browsing when the browser has not offered installation", () => {
    render(<CustomerPwaInstallPrompt />);
    expect(screen.queryByTestId("customer-pwa-install-prompt")).not.toBeInTheDocument();
  });

  it("opens the native browser prompt and records installation only when accepted", async () => {
    render(<CustomerPwaInstallPrompt />);
    const event = installEvent("accepted");
    window.dispatchEvent(event);

    fireEvent.click(screen.getByRole("button", { name: "تثبيت متجر الأغبري" }));
    await waitFor(() => expect(screen.queryByTestId("customer-pwa-install-prompt")).not.toBeInTheDocument());

    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("nasr1_pwa_installed")).toBe("1");
  });

  it("does not mark the app installed when the user declines the browser prompt", async () => {
    render(<CustomerPwaInstallPrompt />);
    const event = installEvent("dismissed");
    window.dispatchEvent(event);

    fireEvent.click(screen.getByRole("button", { name: "تثبيت متجر الأغبري" }));
    await waitFor(() => expect(screen.queryByTestId("customer-pwa-install-prompt")).not.toBeInTheDocument());

    expect(localStorage.getItem("nasr1_pwa_installed")).toBeNull();
  });

  it("shows manual Add to Home Screen instructions on iOS Safari and remembers dismissal", async () => {
    Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Version/17.0 Mobile Safari" });
    render(<CustomerPwaInstallPrompt />);

    expect(screen.getByTestId("customer-pwa-install-prompt")).toHaveTextContent("إضافة إلى الشاشة الرئيسية");
    fireEvent.click(screen.getByRole("button", { name: "فهمت إرشادات التثبيت" }));
    await waitFor(() => expect(screen.queryByTestId("customer-pwa-install-prompt")).not.toBeInTheDocument());
    expect(localStorage.getItem("nasr1_pwa_ios_install_hint_dismissed")).toBe("1");
  });

  it("stays hidden when already running in standalone mode", () => {
    Object.defineProperty(navigator, "standalone", { configurable: true, value: true });
    render(<CustomerPwaInstallPrompt />);
    expect(screen.queryByTestId("customer-pwa-install-prompt")).not.toBeInTheDocument();
  });
});
