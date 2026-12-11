// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AdminOrderShipmentPanel } from "@/components/AdminOrderShipmentPanel";

const { mockRpc } = vi.hoisted(() => ({ mockRpc: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: { rpc: mockRpc } }));

const ORDER_ID = "60000000-0000-4000-8000-000000000001";
const EMPTY = { order_id: ORDER_ID, order_number: "ORD-A-001", shipments: [] };

afterEach(() => cleanup());
beforeEach(() => mockRpc.mockReset());

describe("AdminOrderShipmentPanel", () => {
  it("records a prepared shipment using the staff RPC and refreshes the persisted timeline", async () => {
    let readCount = 0;
    mockRpc.mockImplementation(async (name: string, args: Record<string, unknown>) => {
      if (name === "get_customer_order_shipments") {
        readCount += 1;
        if (readCount === 1) return { data: EMPTY, error: null };
        return {
          data: {
            order_id: ORDER_ID,
            order_number: "ORD-A-001",
            shipments: [{
              id: "71000000-0000-4000-8000-000000000001",
              carrier_name: "شركة النقل",
              tracking_reference: "TRK-001",
              estimated_delivery_at: null,
              created_at: "2026-12-11T00:00:00.000Z",
              events: [{
                id: "72000000-0000-4000-8000-000000000001",
                event_type: "prepared",
                customer_message: "تم تجهيز الشحنة",
                occurred_at: "2026-12-11T00:00:00.000Z",
              }],
            }],
          },
          error: null,
        };
      }
      if (name !== "record_customer_order_shipment_event") {
        return { data: null, error: new Error(`Unexpected shipment RPC: ${String(name)}`) };
      }
      return {
        data: {
          order_id: ORDER_ID,
          shipment_id: "71000000-0000-4000-8000-000000000001",
          event_id: "72000000-0000-4000-8000-000000000001",
          event_type: args.p_event_type,
          replayed: false,
        },
        error: null,
      };
    });

    render(<AdminOrderShipmentPanel orderId={ORDER_ID} />);
    await screen.findByText("لا توجد شحنات مسجلة لهذا الطلب بعد.");

    fireEvent.change(screen.getByLabelText("شركة النقل (اختياري)"), { target: { value: "شركة النقل" } });
    fireEvent.change(screen.getByLabelText("رقم التتبع / المرجع (اختياري)"), { target: { value: "TRK-001" } });
    fireEvent.change(screen.getByLabelText("رسالة تظهر للعميل (اختياري)"), { target: { value: "تم تجهيز الشحنة" } });
    fireEvent.click(screen.getByRole("button", { name: /حفظ حدث الشحنة/ }));

    await screen.findByText("حُفظ حدث الشحنة وسُجل في سجل التدقيق.");
    expect(mockRpc).toHaveBeenCalledWith("record_customer_order_shipment_event", expect.objectContaining({
      p_order_id: ORDER_ID,
      p_event_type: "prepared",
      p_shipment_id: null,
      p_carrier_name: "شركة النقل",
      p_tracking_reference: "TRK-001",
      p_customer_message: "تم تجهيز الشحنة",
    }));
    expect(await screen.findByText(/TRK-001/)).toBeInTheDocument();
    expect(screen.getByText("تم تجهيز الشحنة")).toBeInTheDocument();
  });

  it("reuses the exact request key and timestamp when the staff retries after an uncertain response", async () => {
    let writeCount = 0;
    mockRpc.mockImplementation(async (name: string, args: Record<string, unknown>) => {
      if (name === "get_customer_order_shipments") return { data: EMPTY, error: null };
      if (name !== "record_customer_order_shipment_event") {
        return { data: null, error: new Error(`Unexpected shipment RPC: ${String(name)}`) };
      }
      writeCount += 1;
      if (writeCount === 1) return { data: null, error: new Error("transport lost") };
      return {
        data: {
          order_id: ORDER_ID,
          shipment_id: "71000000-0000-4000-8000-000000000001",
          event_id: "72000000-0000-4000-8000-000000000001",
          event_type: args.p_event_type,
          replayed: true,
        },
        error: null,
      };
    });

    render(<AdminOrderShipmentPanel orderId={ORDER_ID} />);
    await screen.findByText("لا توجد شحنات مسجلة لهذا الطلب بعد.");
    const submit = screen.getByRole("button", { name: /حفظ حدث الشحنة/ });

    fireEvent.change(screen.getByLabelText("رسالة تظهر للعميل (اختياري)"), { target: { value: "تم تجهيز الشحنة" } });
    fireEvent.click(submit);
    await screen.findByRole("alert");
    fireEvent.click(submit);

    await screen.findByText("تم تأكيد نتيجة الطلب السابق دون تكرار الحدث.");
    const writeCalls = mockRpc.mock.calls.filter((call) => call[0] === "record_customer_order_shipment_event");
    expect(writeCalls).toHaveLength(2);
    expect(writeCalls[0]?.[1]).toEqual(writeCalls[1]?.[1]);
  });

  it("keeps carrier, tracking and ETA absent for an order with no source shipment", async () => {
    mockRpc.mockResolvedValue({ data: EMPTY, error: null });
    render(<AdminOrderShipmentPanel orderId={ORDER_ID} />);
    await screen.findByText("لا توجد شحنات مسجلة لهذا الطلب بعد.");
    expect(screen.queryByText(/TRK-/)).not.toBeInTheDocument();
    expect(screen.queryByText("تم التسليم")).not.toBeInTheDocument();
  });
});
