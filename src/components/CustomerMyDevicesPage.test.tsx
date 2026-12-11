// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: {
    id: "auth-customer",
    profileId: "profile-customer",
    name: "عميل اختبار",
    isStaff: false,
    roles: ["customer"],
  },
  tables: {} as Record<string, unknown[]>,
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: mocks.user, ready: true, sessionRevision: 1 }),
}));
vi.mock("@/components/Login", () => ({ Login: () => <div>تسجيل الدخول</div> }));
vi.mock("@/components/CustomerDeviceChangeRequests", () => ({
  CustomerDeviceChangeRequestsPanel: () => null,
}));
vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: (table: string) => {
      const query: Record<string, (...args: unknown[]) => unknown> = {};
      query.select = () => query;
      query.order = () => query;
      query.range = () => Promise.resolve({ data: mocks.tables[table] ?? [], error: null });
      query.in = () => Promise.resolve({ data: mocks.tables[table] ?? [], error: null });
      return query;
    },
  },
}));

import { CustomerMyDevicesPage } from "./CustomerMyDevicesPage";

const assetOneId = "11111111-1111-4111-8111-111111111111";
const assetTwoId = "22222222-2222-4222-8222-222222222222";
const orderOneId = "33333333-3333-4333-8333-333333333333";
const orderTwoId = "44444444-4444-4444-8444-444444444444";
const invoiceOneId = "55555555-5555-4555-8555-555555555555";
const invoiceTwoId = "66666666-6666-4666-8666-666666666666";

function asset(id: string, name: string, serial: string, orderId: string, invoiceId: string) {
  return {
    id,
    product_id: id,
    source_order_id: orderId,
    source_invoice_id: invoiceId,
    asset_name: name,
    manufacturer: "شركة الأجهزة",
    model: "M-100",
    serial_number: serial,
    purchase_date: "2026-11-01",
    warranty_provider: "المورد",
    warranty_reference: "WR-" + serial,
    warranty_start_date: "2026-11-01",
    warranty_end_date: "2027-11-01",
    coverage_reference: "COV-" + serial,
    coverage_start_date: "2026-11-01",
    coverage_end_date: "2027-05-01",
    status: "active",
    created_at: "2026-11-02T10:00:00.000Z",
    updated_at: "2026-11-02T10:00:00.000Z",
  };
}

beforeEach(() => {
  mocks.tables = {
    customer_assets: [
      asset(assetOneId, "ثلاجة العرض الأولى", "SER-001", orderOneId, invoiceOneId),
      asset(assetTwoId, "ثلاجة العرض الثانية", "SER-002", orderTwoId, invoiceTwoId),
    ],
    products: [
      { id: assetOneId, name: "ثلاجة A", item_code: "FR-A" },
      { id: assetTwoId, name: "ثلاجة B", item_code: "FR-B" },
    ],
    orders: [
      { id: orderOneId, order_number: "SO-2026-001" },
      { id: orderTwoId, order_number: "SO-2026-002" },
    ],
    customer_invoices: [
      { id: invoiceOneId, invoice_number: "INV-2026-001" },
      { id: invoiceTwoId, invoice_number: "INV-2026-002" },
    ],
    customer_asset_events: [],
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CustomerMyDevicesPage customer actions", () => {
  it("opens the existing service portal with only the selected asset UUID, not device details", async () => {
    render(<CustomerMyDevicesPage />);
    await screen.findByRole("heading", { name: "أجهزتي وأصولي" });
    const links = await screen.findAllByRole("link", { name: "فتح طلب خدمة لهذا الجهاز" });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute(
      "href",
      "/service-cases?request=asset_service&asset_id=" + assetOneId,
    );
    expect(links[0].getAttribute("href")).not.toContain("SER-001");
    expect(links[0].getAttribute("href")).not.toContain("ثلاجة");
  });
});

describe("CustomerMyDevicesPage CSV export", () => {
  it("exports only filtered, loaded devices with public order/invoice refs and no internal ids", async () => {
    const originalCreate = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
    const originalRevoke = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL");
    const blobs: Blob[] = [];
    const createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return "blob:customer-devices-export";
    });
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });

    try {
      render(<CustomerMyDevicesPage />);
      await screen.findByRole("heading", { name: "أجهزتي وأصولي" });
      const search = await screen.findByRole("searchbox", { name: "البحث في أجهزتي" });
      fireEvent.change(search, { target: { value: "SER-002" } });

      expect(screen.getByText("ثلاجة العرض الثانية")).toBeInTheDocument();
      expect(screen.queryByText("ثلاجة العرض الأولى")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "تصدير الأجهزة المعروضة CSV" }));

      await waitFor(() => expect(blobs).toHaveLength(1));
      const csv = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(reader.error);
        reader.readAsText(blobs[0], "utf-8");
      });

      expect(csv).toContain('"SER-002"');
      expect(csv).toContain('"SO-2026-002"');
      expect(csv).toContain('"INV-2026-002"');
      expect(csv).toContain('"FR-B"');
      expect(csv).not.toContain("SER-001");
      expect(csv).not.toContain("SO-2026-001");
      expect(csv).not.toContain("INV-2026-001");
      expect(csv).not.toContain(assetOneId);
      expect(csv).not.toContain(assetTwoId);
      expect(csv).not.toContain(orderOneId);
      expect(csv).not.toContain(orderTwoId);
      expect(csv).not.toContain(invoiceOneId);
      expect(csv).not.toContain(invoiceTwoId);
      expect(csv).not.toMatch(/customer_id|organization_id|profile_id|asset_id|رصيد|تكلفة|هامش/);
    } finally {
      if (originalCreate) Object.defineProperty(URL, "createObjectURL", originalCreate);
      else Reflect.deleteProperty(URL, "createObjectURL");
      if (originalRevoke) Object.defineProperty(URL, "revokeObjectURL", originalRevoke);
      else Reflect.deleteProperty(URL, "revokeObjectURL");
    }
  });
});
