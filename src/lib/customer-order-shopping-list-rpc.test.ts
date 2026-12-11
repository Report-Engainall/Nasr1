import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveCustomerOrderShoppingList } from "@/lib/customer-order-shopping-list-rpc";
import { supabase } from "@/lib/supabase";

vi.mock("@/lib/supabase", () => ({ supabase: { rpc: vi.fn() } }));

const orderId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const productId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const listId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const validLine = {
  product_id: productId.toUpperCase(),
  quantity: 3,
  unit_name: "كرتون",
  base_units_per_unit: 4,
};

beforeEach(() => vi.mocked(supabase.rpc).mockReset());

describe("customer order -> shopping list RPC client contract", () => {
  it("calls the idempotent server RPC with normalized validated lines and returns the persisted list ID", async () => {
    vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: listId, error: null } as never);

    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: orderId.toUpperCase(),
      name: "  إعادة طلب الأسبوع  ",
      items: [validLine],
    })).resolves.toBe(listId);

    expect(supabase.rpc).toHaveBeenCalledWith("save_customer_order_shopping_list", {
      p_source_order_id: orderId,
      p_name: "إعادة طلب الأسبوع",
      p_items: [{
        product_id: productId,
        quantity: 3,
        unit_name: "كرتون",
        base_units_per_unit: 4,
      }],
    });
  });

  it("rejects malformed source order IDs before calling the backend", async () => {
    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: "not-an-order",
      name: "قائمة",
      items: [validLine],
    })).rejects.toThrow("معرّف الطلب الأصلي");
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("rejects duplicate products and invalid unit factors before calling the backend", async () => {
    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: orderId,
      name: "قائمة الطلب",
      items: [validLine, { ...validLine, product_id: productId }],
    })).rejects.toThrow("تكرار الصنف");
    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: orderId,
      name: "قائمة الطلب",
      items: [{ ...validLine, base_units_per_unit: 0 }],
    })).rejects.toThrow("معرّف الصنف والكمية");
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("surfaces the server's conflicting replay instead of creating a duplicate list", async () => {
    vi.mocked(supabase.rpc).mockResolvedValueOnce({
      data: null,
      error: { code: "23505", message: "source order payload differs" },
    } as never);

    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: orderId,
      name: "قائمة الطلب",
      items: [validLine],
    })).rejects.toThrow("محتوى مختلف");
  });

  it("never treats a malformed RPC response as a successful save", async () => {
    vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: null, error: null } as never);
    await expect(saveCustomerOrderShoppingList({
      sourceOrderId: orderId,
      name: "قائمة الطلب",
      items: [validLine],
    })).rejects.toThrow("لم يؤكد الخادم");
  });
});
