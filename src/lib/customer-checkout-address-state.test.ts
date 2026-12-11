import { describe, expect, it } from "vitest";
import { getCustomerAddressListState } from "@/lib/customer-checkout-address-state";

describe("customer checkout delivery-address read state", () => {
  const available = true;

  it("keeps address data unavailable before a customer identity is available", () => {
    expect(getCustomerAddressListState({ available: false, loading: false, loaded: false, error: null, count: 0 })).toBe("unavailable");
  });

  it("does not announce an empty address book before the first request completes", () => {
    expect(getCustomerAddressListState({ available, loading: false, loaded: false, error: null, count: 0 })).toBe("loading");
  });

  it("keeps a pending request in loading before stale errors are cleared", () => {
    expect(getCustomerAddressListState({ available, loading: true, loaded: false, error: "previous request failed", count: 0 })).toBe("loading");
  });

  it("does not reinterpret a failed read as an empty address book", () => {
    expect(getCustomerAddressListState({ available, loading: false, loaded: false, error: "network unavailable", count: 0 })).toBe("error");
  });

  it("treats an empty address book as empty only after a successful read", () => {
    expect(getCustomerAddressListState({ available, loading: false, loaded: true, error: "", count: 0 })).toBe("empty");
  });

  it("marks a successfully loaded address book as ready", () => {
    expect(getCustomerAddressListState({ available, loading: false, loaded: true, error: null, count: 2 })).toBe("ready");
  });

  it("fails closed for invalid counts instead of treating them as an empty list", () => {
    for (const count of [Number.NaN, -1, 1.5, Number.POSITIVE_INFINITY]) {
      expect(getCustomerAddressListState({ available, loading: false, loaded: true, error: null, count })).toBe("error");
    }
  });
});
