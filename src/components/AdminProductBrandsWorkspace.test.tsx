// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  fetchBrands: vi.fn(),
  saveBrand: vi.fn(),
  setBrandActive: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ useAuth: mocks.useAuth }));
vi.mock("@/lib/admin-product-brands", () => ({
  fetchAdminProductBrands: mocks.fetchBrands,
  saveAdminProductBrand: mocks.saveBrand,
  setAdminProductBrandActive: mocks.setBrandActive,
}));

import { AdminProductBrandsWorkspace } from "./AdminProductBrandsWorkspace";

const BRAND = {
  id: "brand-1",
  name: "الأصيل",
  name_en: "Al Aseel",
  is_active: true,
  products_count: 2,
  active_products_count: 2,
  created_at: "2026-12-30T10:00:00.000Z",
  updated_at: "2026-12-30T10:00:00.000Z",
};
const UNUSED_BRAND = {
  ...BRAND,
  id: "brand-2",
  name: "الصفوة",
  name_en: null,
  is_active: false,
  products_count: 0,
  active_products_count: 0,
};

afterEach(() => cleanup());
beforeEach(() => {
  vi.clearAllMocks();
  mocks.useAuth.mockReturnValue({ user: { id: "admin", profileId: "profile-1", roles: ["admin"] } });
  mocks.fetchBrands.mockResolvedValue([BRAND, UNUSED_BRAND]);
  mocks.saveBrand.mockImplementation(async (input: { id: string | null; name: string; nameEn: string | null }) => ({
    id: input.id ?? "brand-3", name: input.name, name_en: input.nameEn, is_active: true,
  }));
  mocks.setBrandActive.mockImplementation(async (id: string, isActive: boolean) => ({
    id, name: UNUSED_BRAND.name, name_en: null, is_active: isActive,
  }));
});

describe("AdminProductBrandsWorkspace", () => {
  it("loads tenant brand records and product-link counts for administrators", async () => {
    render(<AdminProductBrandsWorkspace />);
    expect(await screen.findByText("الأصيل")).toBeInTheDocument();
    expect(screen.getByText("الصفوة")).toBeInTheDocument();
    expect(screen.getByText("إدارة العلامات التجارية")).toBeInTheDocument();
    expect(mocks.fetchBrands).toHaveBeenCalledTimes(1);
    const row = screen.getByText("الأصيل").closest("tr");
    expect(row).toBeInTheDocument();
    expect(row).toHaveTextContent(/٢/);
  });

  it("allows the manager role to access the same tenant-scoped workspace", async () => {
    mocks.useAuth.mockReturnValue({ user: { id: "manager", profileId: "profile-manager", roles: ["manager"] } });
    render(<AdminProductBrandsWorkspace />);
    expect(await screen.findByText("الأصيل")).toBeInTheDocument();
    expect(mocks.fetchBrands).toHaveBeenCalledTimes(1);
  });

  it("does not call brand RPCs for non-manager staff roles", () => {
    mocks.useAuth.mockReturnValue({ user: { id: "staff", profileId: "staff-1", roles: ["staff"] } });
    render(<AdminProductBrandsWorkspace />);
    expect(screen.getByRole("alert")).toHaveTextContent("محصورة بمدير النظام أو المدير");
    expect(mocks.fetchBrands).not.toHaveBeenCalled();
    expect(mocks.saveBrand).not.toHaveBeenCalled();
    expect(mocks.setBrandActive).not.toHaveBeenCalled();
  });

  it("creates a brand through the typed server command then refreshes the list", async () => {
    render(<AdminProductBrandsWorkspace />);
    await screen.findByText("الأصيل");
    fireEvent.change(screen.getByLabelText("اسم العلامة بالعربية"), { target: { value: "البركة" } });
    fireEvent.change(screen.getByLabelText("اسم العلامة بالإنجليزية"), { target: { value: "Al Baraka" } });
    fireEvent.click(screen.getByRole("button", { name: "إضافة العلامة" }));

    await waitFor(() => expect(mocks.saveBrand).toHaveBeenCalledWith({
      id: null, name: "البركة", nameEn: "Al Baraka",
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("تمت إضافة العلامة التجارية");
    expect(mocks.fetchBrands).toHaveBeenCalledTimes(2);
  });

  it("edits an existing brand without creating a duplicate", async () => {
    render(<AdminProductBrandsWorkspace />);
    await screen.findByText("الأصيل");
    const row = screen.getByText("الأصيل").closest("tr") as HTMLElement;
    fireEvent.click(within(row).getByRole("button", { name: /تعديل/ }));
    fireEvent.change(screen.getByLabelText("اسم العلامة بالعربية"), { target: { value: "الأصيل التجاري" } });
    fireEvent.click(screen.getByRole("button", { name: "حفظ التعديل" }));

    await waitFor(() => expect(mocks.saveBrand).toHaveBeenCalledWith({
      id: "brand-1", name: "الأصيل التجاري", nameEn: "Al Aseel",
    }));
  });

  it("does not offer a disable action for a brand still referenced by products", async () => {
    render(<AdminProductBrandsWorkspace />);
    await screen.findByText("الأصيل");
    const row = screen.getByText("الأصيل").closest("tr") as HTMLElement;
    const disable = within(row).getByRole("button", { name: /تعطيل/ });
    expect(disable).toBeDisabled();
    expect(disable).toHaveAttribute("title", "انقل المنتجات إلى علامة أخرى أولًا.");
    expect(mocks.setBrandActive).not.toHaveBeenCalled();
  });

  it("can re-enable an unused inactive brand through the server command", async () => {
    render(<AdminProductBrandsWorkspace />);
    await screen.findByText("الصفوة");
    const row = screen.getByText("الصفوة").closest("tr") as HTMLElement;
    fireEvent.click(within(row).getByRole("button", { name: /تفعيل/ }));
    await waitFor(() => expect(mocks.setBrandActive).toHaveBeenCalledWith("brand-2", true));
  });

  it("keeps the empty state and explicit retry when the server read fails", async () => {
    mocks.fetchBrands.mockRejectedValueOnce(new Error("تعذر الاتصال."));
    render(<AdminProductBrandsWorkspace />);
    expect(await screen.findByRole("alert")).toHaveTextContent("تعذر الاتصال.");
    fireEvent.click(screen.getByRole("button", { name: "إعادة المحاولة" }));
    expect(await screen.findByText("الأصيل")).toBeInTheDocument();
    expect(mocks.fetchBrands).toHaveBeenCalledTimes(2);
  });
});
