import { afterEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("./supabase", () => ({ supabase: { rpc } }));

import {
  cancelMyCustomerItemReservation,
  createMyCustomerItemReservation,
  fetchMyCustomerItemReservations,
  linkMyCustomerItemReservationToOrder,
  fetchMyCustomerReservationBranches,
  parseCustomerItemReservations,
  parseCustomerReservationBranches,
} from "./customer-item-reservations";

const BRANCH_ID = "a0000000-0000-4000-8000-000000000001";
const PRODUCT_ID = "a0000000-0000-4000-8000-000000000002";
const RESERVATION_ID = "a0000000-0000-4000-8000-000000000003";
const CUSTOMER_ORDER_ID = "a0000000-0000-4000-8000-000000000004";
const AS_OF = "2026-12-11T02:00:00.000Z";

afterEach(() => {
  rpc.mockReset();
  vi.restoreAllMocks();
});

describe("customer item reservation RPC contracts", () => {
  it("parses only branches the server reports as enabled and assigned", () => {
    expect(parseCustomerReservationBranches({
      branches: [{
        branch_id: BRANCH_ID,
        branch_name: "فرع صنعاء",
        hold_duration_minutes: 30,
        policy_revision: 2,
      }],
      as_of: AS_OF,
    })).toEqual({
      branches: [{
        branchId: BRANCH_ID,
        branchName: "فرع صنعاء",
        holdDurationMinutes: 30,
        policyRevision: 2,
      }],
      asOf: AS_OF,
    });
  });

  it("rejects malformed branch policies rather than showing made-up defaults", () => {
    expect(() => parseCustomerReservationBranches({
      branches: [{
        branch_id: BRANCH_ID,
        branch_name: "فرع صنعاء",
        hold_duration_minutes: 0,
        policy_revision: 1,
      }],
      as_of: AS_OF,
    })).toThrow(/مدة الحجز/);
  });

  it("parses tenant-scoped reservations, terminal status and linked order references", () => {
    const snapshot = parseCustomerItemReservations({
      reservations: [{
        reservation_id: RESERVATION_ID,
        product_id: PRODUCT_ID,
        product_name: "سكر أبيض",
        item_code: "SUG-001",
        branch_id: BRANCH_ID,
        branch_name: "فرع صنعاء",
        quantity: "12.000",
        unit_name: "كرتون",
        status: "converted",
        created_at: AS_OF,
        expires_at: "2026-12-11T02:30:00.000Z",
        linked_order_id: CUSTOMER_ORDER_ID,
        order_number: "ORD-2026-0100",
      }],
      as_of: AS_OF,
    });
    expect(snapshot.reservations[0]).toMatchObject({
      reservationId: RESERVATION_ID,
      productName: "سكر أبيض",
      quantity: "12.000",
      status: "converted",
      linkedOrderId: CUSTOMER_ORDER_ID,
      orderNumber: "ORD-2026-0100",
    });
  });

  it("rejects unknown status, invalid quantity and malformed order identity", () => {
    const base = {
      reservation_id: RESERVATION_ID,
      product_id: PRODUCT_ID,
      product_name: "سكر أبيض",
      item_code: "SUG-001",
      branch_id: BRANCH_ID,
      branch_name: "فرع صنعاء",
      quantity: "1",
      unit_name: "كرتون",
      status: "active",
      created_at: AS_OF,
      expires_at: "2026-12-11T02:30:00.000Z",
      linked_order_id: null,
      order_number: null,
    };
    expect(() => parseCustomerItemReservations({ reservations: [{ ...base, status: "reserved" }], as_of: AS_OF }))
      .toThrow(/حالة حجز الصنف/);
    expect(() => parseCustomerItemReservations({ reservations: [{ ...base, quantity: "0" }], as_of: AS_OF }))
      .toThrow(/كمية الحجز/);
    expect(() => parseCustomerItemReservations({ reservations: [{ ...base, linked_order_id: "invalid" }], as_of: AS_OF }))
      .toThrow(/الطلب المرتبط/);
  });

  it("uses customer-scoped read RPCs without accepting customer or tenant identifiers", async () => {
    rpc.mockResolvedValueOnce({
      data: { branches: [], as_of: AS_OF },
      error: null,
    });
    await expect(fetchMyCustomerReservationBranches()).resolves.toMatchObject({ branches: [] });
    expect(rpc).toHaveBeenCalledWith("get_my_customer_reservation_branches");

    rpc.mockResolvedValueOnce({
      data: { reservations: [], as_of: AS_OF },
      error: null,
    });
    await expect(fetchMyCustomerItemReservations()).resolves.toMatchObject({ reservations: [] });
    expect(rpc).toHaveBeenCalledWith("get_my_customer_item_reservations");
  });

  it("sends the sale unit and exact customer reservation request key to the server", async () => {
    rpc.mockResolvedValueOnce({
      data: {
        reservation_id: RESERVATION_ID,
        status: "active",
        quantity: "6.000",
        unit_name: "كرتون",
        expires_at: "2026-12-11T02:30:00.000Z",
        linked_order_id: null,
        idempotent_replay: false,
      },
      error: null,
    });
    await expect(createMyCustomerItemReservation({
      productId: PRODUCT_ID,
      branchId: BRANCH_ID,
      quantity: 6,
      unitName: "كرتون",
      idempotencyKey: "reservation-request-key-001",
    })).resolves.toMatchObject({
      reservationId: RESERVATION_ID,
      status: "active",
      quantity: "6.000",
      idempotentReplay: false,
    });
    expect(rpc).toHaveBeenCalledWith("create_customer_item_reservation", {
      p_product_id: PRODUCT_ID,
      p_branch_id: BRANCH_ID,
      p_quantity: 6,
      p_unit_name: "كرتون",
      p_idempotency_key: "reservation-request-key-001",
    });
  });

  it("rejects invalid create input before sending a request", async () => {
    await expect(createMyCustomerItemReservation({
      productId: PRODUCT_ID,
      branchId: BRANCH_ID,
      quantity: 1.5,
      unitName: "كرتون",
      idempotencyKey: "reservation-request-key-002",
    })).rejects.toThrow(/تحقق من الصنف/);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("cancels by reservation ID only and parses the server-confirmed release result", async () => {
    rpc.mockResolvedValueOnce({
      data: { reservation_id: RESERVATION_ID, status: "cancelled", cancelled: true },
      error: null,
    });
    await expect(cancelMyCustomerItemReservation(
      RESERVATION_ID,
      "reservation-cancel-key-001",
    )).resolves.toEqual({
      reservationId: RESERVATION_ID,
      status: "cancelled",
      cancelled: true,
    });
    expect(rpc).toHaveBeenCalledWith("cancel_my_customer_item_reservation", {
      p_reservation_id: RESERVATION_ID,
      p_idempotency_key: "reservation-cancel-key-001",
    });
  });

  it("propagates server failures without translating them into success", async () => {
    const failure = { message: "permission denied", code: "42501" };
    rpc.mockResolvedValueOnce({ data: null, error: failure });
    await expect(fetchMyCustomerItemReservations()).rejects.toBe(failure);
  });
});


describe("customer reservation to order link RPC", () => {
  it("links only the named reservation to the named customer-owned draft order", async () => {
    rpc.mockResolvedValueOnce({
      data: {
        reservation_id: RESERVATION_ID,
        order_id: CUSTOMER_ORDER_ID,
        status: "linked",
        expires_at: "2026-12-11T02:30:00.000Z",
      },
      error: null,
    });
    await expect(linkMyCustomerItemReservationToOrder(
      RESERVATION_ID,
      CUSTOMER_ORDER_ID,
      "reservation-link-key-0001",
    )).resolves.toEqual({
      reservationId: RESERVATION_ID,
      orderId: CUSTOMER_ORDER_ID,
      status: "linked",
      expiresAt: "2026-12-11T02:30:00.000Z",
    });
    expect(rpc).toHaveBeenCalledWith("link_my_customer_item_reservation_to_order", {
      p_reservation_id: RESERVATION_ID,
      p_order_id: CUSTOMER_ORDER_ID,
      p_idempotency_key: "reservation-link-key-0001",
    });
  });

  it("rejects a result that claims a different reservation or another order", async () => {
    rpc.mockResolvedValueOnce({
      data: {
        reservation_id: RESERVATION_ID,
        order_id: "a0000000-0000-4000-8000-000000000099",
        status: "linked",
        expires_at: "2026-12-11T02:30:00.000Z",
      },
      error: null,
    });
    await expect(linkMyCustomerItemReservationToOrder(
      RESERVATION_ID,
      CUSTOMER_ORDER_ID,
      "reservation-link-key-0002",
    )).rejects.toThrow(/لم يؤكد الخادم/);
  });

  it("rejects malformed identities before any RPC and propagates authorization failures", async () => {
    await expect(linkMyCustomerItemReservationToOrder(
      "invalid",
      CUSTOMER_ORDER_ID,
      "reservation-link-key-0003",
    )).rejects.toThrow(/معرّف الحجز/);
    expect(rpc).not.toHaveBeenCalled();

    const denial = { code: "42501", message: "not this customer's draft order" };
    rpc.mockResolvedValueOnce({ data: null, error: denial });
    await expect(linkMyCustomerItemReservationToOrder(
      RESERVATION_ID,
      CUSTOMER_ORDER_ID,
      "reservation-link-key-0004",
    )).rejects.toBe(denial);
  });
});
