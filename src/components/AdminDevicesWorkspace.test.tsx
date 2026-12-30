// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  employeeNotice: vi.fn(),
  customerRequestNotice: vi.fn(),
}));

vi.mock("@/components/DeviceManagement", () => ({
  DeviceManagement: ({ onNotice }: { onNotice: (message: string) => void }) => (
    <section aria-label="الأجهزة والجلسات">
      <h2>جلسات موظفي المؤسسة</h2>
      <button type="button" onClick={() => onNotice("تم تحديث الجلسات")}>تحديث جلسات الموظفين</button>
    </section>
  ),
}));

vi.mock("@/components/CustomerDeviceChangeRequests", () => ({
  AdminCustomerDeviceChangeRequests: ({ onNotice }: { onNotice: (message: string) => void }) => (
    <section aria-label="طلبات تغيير أجهزة العملاء">
      <h2>طلبات تغيير أجهزة العملاء</h2>
      <button type="button" onClick={() => onNotice("تم اعتماد الجهاز")}>اعتماد جهاز عميل</button>
    </section>
  ),
}));

import { AdminDevicesWorkspace } from "./AdminDevicesWorkspace";

describe("AdminDevicesWorkspace", () => {
  it("mounts employee session management and customer device approvals as separate workflows", () => {
    render(
      <AdminDevicesWorkspace
        onNotice={(message) => {
          mocks.employeeNotice(message);
          mocks.customerRequestNotice(message);
        }}
      />,
    );

    expect(screen.getByRole("region", { name: "الأجهزة والجلسات" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "طلبات تغيير أجهزة العملاء" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "جلسات موظفي المؤسسة" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "طلبات تغيير أجهزة العملاء" })).toBeInTheDocument();
  });

  it("forwards messages from both independent workflows to the shared admin notice channel", async () => {
    const notice = vi.fn();
    render(<AdminDevicesWorkspace onNotice={notice} />);

    screen.getByRole("button", { name: "تحديث جلسات الموظفين" }).click();
    expect(notice).toHaveBeenCalledWith("تم تحديث الجلسات");

    screen.getByRole("button", { name: "اعتماد جهاز عميل" }).click();
    expect(notice).toHaveBeenCalledWith("تم اعتماد الجهاز");
  });
});
