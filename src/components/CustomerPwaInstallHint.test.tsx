// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CustomerPwaInstallHint } from "./CustomerPwaInstallHint";

let originalUserAgent: PropertyDescriptor | undefined;
let originalPlatform: PropertyDescriptor | undefined;
let originalTouchPoints: PropertyDescriptor | undefined;
let originalStandalone: PropertyDescriptor | undefined;
let originalMatchMedia: PropertyDescriptor | undefined;

function setNavigator(values: { userAgent?: string; platform?: string; maxTouchPoints?: number; standalone?: boolean }) {
  if (values.userAgent !== undefined) Object.defineProperty(navigator, "userAgent", { configurable: true, value: values.userAgent });
  if (values.platform !== undefined) Object.defineProperty(navigator, "platform", { configurable: true, value: values.platform });
  if (values.maxTouchPoints !== undefined) Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: values.maxTouchPoints });
  if (values.standalone !== undefined) Object.defineProperty(navigator, "standalone", { configurable: true, value: values.standalone });
}

beforeEach(() => {
  localStorage.clear();
  originalUserAgent = Object.getOwnPropertyDescriptor(navigator, "userAgent");
  originalPlatform = Object.getOwnPropertyDescriptor(navigator, "platform");
  originalTouchPoints = Object.getOwnPropertyDescriptor(navigator, "maxTouchPoints");
  originalStandalone = Object.getOwnPropertyDescriptor(navigator, "standalone");
  originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
  setNavigator({
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Version/17.0 Mobile Safari/604.1",
    platform: "iPhone",
    maxTouchPoints: 5,
    standalone: false,
  });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })),
  });
});

afterEach(() => {
  cleanup();
  for (const [key, descriptor] of [
    ["userAgent", originalUserAgent],
    ["platform", originalPlatform],
    ["maxTouchPoints", originalTouchPoints],
    ["standalone", originalStandalone],
  ] as const) {
    if (descriptor) Object.defineProperty(navigator, key, descriptor);
    else Reflect.deleteProperty(navigator, key);
  }
  if (originalMatchMedia) Object.defineProperty(window, "matchMedia", originalMatchMedia);
  else Reflect.deleteProperty(window, "matchMedia");
  vi.unstubAllGlobals();
});

describe("CustomerPwaInstallHint", () => {
  it("shows manual Add to Home Screen instructions on iOS Safari", async () => {
    render(<CustomerPwaInstallHint />);
    const hint = await screen.findByTestId("customer-pwa-ios-install-hint");
    expect(hint).toHaveTextContent("إضافة إلى الشاشة الرئيسية");
    expect(hint).toHaveTextContent("قائمة مشاركة Safari");
  });

  it("remembers dismissal and does not show the hint again", async () => {
    const first = render(<CustomerPwaInstallHint />);
    await screen.findByTestId("customer-pwa-ios-install-hint");
    fireEvent.click(screen.getByRole("button", { name: "إخفاء إرشادات تثبيت التطبيق" }));
    expect(screen.queryByTestId("customer-pwa-ios-install-hint")).not.toBeInTheDocument();
    expect(localStorage.getItem("nasr1_pwa_ios_install_hint_dismissed")).toBe("1");

    first.unmount();
    render(<CustomerPwaInstallHint />);
    expect(screen.queryByTestId("customer-pwa-ios-install-hint")).not.toBeInTheDocument();
  });

  it("does not duplicate the native install prompt on Chrome for iOS", () => {
    setNavigator({ userAgent: "Mozilla/5.0 (iPhone) CriOS/130.0 Mobile Safari/604.1" });
    render(<CustomerPwaInstallHint />);
    expect(screen.queryByTestId("customer-pwa-ios-install-hint")).not.toBeInTheDocument();
  });

  it("stays hidden when the app is already installed in standalone mode", () => {
    setNavigator({ standalone: true });
    render(<CustomerPwaInstallHint />);
    expect(screen.queryByTestId("customer-pwa-ios-install-hint")).not.toBeInTheDocument();
  });

  it("recognizes iPadOS desktop user agents with touch input", async () => {
    setNavigator({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/17.0 Safari/604.1",
      platform: "MacIntel",
      maxTouchPoints: 5,
    });
    render(<CustomerPwaInstallHint />);
    expect(await screen.findByTestId("customer-pwa-ios-install-hint")).toBeInTheDocument();
  });

  it("does not show the iOS hint on desktop Safari", () => {
    setNavigator({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Version/17.0 Safari/604.1",
      platform: "MacIntel",
      maxTouchPoints: 0,
    });
    render(<CustomerPwaInstallHint />);
    expect(screen.queryByTestId("customer-pwa-ios-install-hint")).not.toBeInTheDocument();
  });
});
