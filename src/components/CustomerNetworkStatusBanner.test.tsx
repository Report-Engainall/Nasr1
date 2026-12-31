// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CustomerNetworkStatusBanner } from "./CustomerNetworkStatusBanner";

let originalOnlineDescriptor: PropertyDescriptor | undefined;

function setOnline(online: boolean) {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: online,
  });
}

beforeEach(() => {
  originalOnlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  setOnline(true);
});

afterEach(() => {
  cleanup();
  if (originalOnlineDescriptor) {
    Object.defineProperty(navigator, "onLine", originalOnlineDescriptor);
  } else {
    Reflect.deleteProperty(navigator, "onLine");
  }
});

describe("CustomerNetworkStatusBanner", () => {
  it("stays hidden while the browser reports an active connection", () => {
    render(<CustomerNetworkStatusBanner />);
    expect(screen.queryByTestId("customer-offline-banner")).not.toBeInTheDocument();
  });

  it("shows a truthful server-confirmation warning after an offline event", () => {
    render(<CustomerNetworkStatusBanner />);

    setOnline(false);
    fireEvent(window, new Event("offline"));

    const banner = screen.getByRole("status");
    expect(banner).toHaveAttribute("data-testid", "customer-offline-banner");
    expect(banner).toHaveTextContent("الاتصال بالإنترنت منقطع");
    expect(banner).toHaveTextContent("حتى يعود الاتصال ويؤكد الخادم نجاح الحفظ");
  });

  it("removes the warning after the browser reports that the connection is restored", () => {
    setOnline(false);
    render(<CustomerNetworkStatusBanner />);
    expect(screen.getByTestId("customer-offline-banner")).toBeInTheDocument();

    setOnline(true);
    fireEvent(window, new Event("online"));

    expect(screen.queryByTestId("customer-offline-banner")).not.toBeInTheDocument();
  });

  it("reads an already-offline browser state on first render", () => {
    setOnline(false);
    render(<CustomerNetworkStatusBanner />);
    expect(screen.getByTestId("customer-offline-banner")).toBeInTheDocument();
  });
});
