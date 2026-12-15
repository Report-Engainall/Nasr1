import { describe, expect, it } from "vitest";
import {
  customerCheckoutAddressStorageKey,
  isCustomerCheckoutAddressAllowed,
  persistCustomerCheckoutAddressId,
  readPendingCheckoutAddressId,
  restoreCustomerCheckoutAddressId,
  type CustomerCheckoutAddressStorage,
} from "./customer-checkout-address-state";

const PROFILE_A = "10000000-0000-4000-8000-000000000001";
const PROFILE_B = "10000000-0000-4000-8000-000000000002";
const ADDRESS_A = "20000000-0000-4000-8000-000000000001";
const ADDRESS_B = "20000000-0000-4000-8000-000000000002";
const addresses = [
  { id: ADDRESS_A, is_default: false },
  { id: ADDRESS_B, is_default: true },
];

function memoryStorage(seed: Record<string, string> = {}): CustomerCheckoutAddressStorage & {
  values: Map<string, string>;
} {
  const values = new Map(Object.entries(seed));
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  };
}

describe("profile-scoped checkout address recovery", () => {
  it("persists only the selected address ID and restores it after a checkout remount", () => {
    const storage = memoryStorage();
    expect(customerCheckoutAddressStorageKey(PROFILE_A)).toContain(PROFILE_A);
    expect(persistCustomerCheckoutAddressId(storage, PROFILE_A, ADDRESS_A)).toBe(true);
    expect(restoreCustomerCheckoutAddressId(storage, PROFILE_A, addresses)).toEqual({
      addressId: ADDRESS_A,
      status: "restored",
    });
    const saved = JSON.parse(storage.getItem(customerCheckoutAddressStorageKey(PROFILE_A)!)!);
    expect(saved).toEqual({ version: 1, profileId: PROFILE_A, addressId: ADDRESS_A });
    expect(JSON.stringify(saved)).not.toMatch(/city|address_line|phone|name/i);
  });

  it("keeps the exact previous address from a pending checkout signature for safe idempotent replay", () => {
    const storage = memoryStorage();
    const signature = JSON.stringify({
      profile_id: PROFILE_A,
      payment_terms: "cash_on_delivery",
      items: [],
      delivery_address_id: ADDRESS_A,
    });
    const restored = restoreCustomerCheckoutAddressId(storage, PROFILE_A, [addresses[1]], signature);
    expect(restored).toEqual({
      addressId: ADDRESS_A,
      status: "pending-address-unavailable",
    });
    expect(readPendingCheckoutAddressId(signature, PROFILE_A)).toBe(ADDRESS_A);
  });

  it("never restores a selection from another profile", () => {
    const storage = memoryStorage();
    expect(persistCustomerCheckoutAddressId(storage, PROFILE_A, ADDRESS_A)).toBe(true);
    expect(restoreCustomerCheckoutAddressId(storage, PROFILE_B, addresses)).toEqual({
      addressId: ADDRESS_B,
      status: "defaulted",
    });
  });

  it("uses the server-provided default when a previously saved address was removed", () => {
    const storage = memoryStorage();
    expect(persistCustomerCheckoutAddressId(storage, PROFILE_A, ADDRESS_A)).toBe(true);
    expect(restoreCustomerCheckoutAddressId(storage, PROFILE_A, [addresses[1]])).toEqual({
      addressId: ADDRESS_B,
      status: "stale",
    });
  });

  it("clears malformed state and fails closed on IDs not present in the server address list", () => {
    const key = customerCheckoutAddressStorageKey(PROFILE_A)!;
    const storage = memoryStorage({ [key]: "{bad-json" });
    expect(restoreCustomerCheckoutAddressId(storage, PROFILE_A, addresses).status).toBe("defaulted");
    expect(storage.getItem(key)).toBeNull();
    expect(isCustomerCheckoutAddressAllowed("not-an-id", addresses)).toBe(false);
    expect(isCustomerCheckoutAddressAllowed(ADDRESS_A, [addresses[1]])).toBe(false);
    expect(isCustomerCheckoutAddressAllowed("", [])).toBe(true);
  });

  it("does not accept malformed pending signatures or address IDs", () => {
    expect(readPendingCheckoutAddressId("{bad", PROFILE_A)).toBeNull();
    expect(readPendingCheckoutAddressId(JSON.stringify({
      profile_id: PROFILE_B,
      delivery_address_id: ADDRESS_A,
    }), PROFILE_A)).toBeNull();
    expect(persistCustomerCheckoutAddressId(memoryStorage(), PROFILE_A, "wrong-id")).toBe(false);
    expect(persistCustomerCheckoutAddressId(memoryStorage(), "wrong-profile", ADDRESS_A)).toBe(false);
  });

  it("does not claim persistence when browser session storage is blocked", () => {
    const blocked: CustomerCheckoutAddressStorage = {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
      removeItem: () => { throw new Error("blocked"); },
    };
    expect(persistCustomerCheckoutAddressId(blocked, PROFILE_A, ADDRESS_A)).toBe(false);
  });
});
