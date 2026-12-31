// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CustomerNetworkStatusBanner } from "./CustomerNetworkStatusBanner";

function setOnline(online: boolean) {
  vi.stubGlobal("navigator", { onLine: online });
}

beforeEach(() => {
  setOnline(true);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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

    expect(screen.getByRole("status")).toHaveTextContent("الاتصال بالإنترنت منقطع");
    expect(screen.getByRole("status")).toHaveTextContent("حتى يعود الاتصال ويؤكد الخادم نجاح الحفظ");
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

  it("does not crash when a test or host replaces navigator with a partial object", () => {
    vi.stubGlobal("navigator", {});
    expect(() => render(<CustomerNetworkStatusBanner />)).not.toThrow();
    expect(screen.queryByTestId("customer-offline-banner")).not.toBeInTheDocument();
  });
});
