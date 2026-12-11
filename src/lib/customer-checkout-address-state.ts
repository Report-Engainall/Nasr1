export type CustomerCheckoutAddressOption = Readonly<{
  id: string;
  is_default?: boolean;
}>;

export type CustomerCheckoutAddressStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

export type CustomerCheckoutAddressRestoreStatus =
  | "pending-restored"
  | "pending-address-unavailable"
  | "restored"
  | "defaulted"
  | "stale"
  | "empty";

export type CustomerCheckoutAddressRestoreResult = Readonly<{
  addressId: string;
  status: CustomerCheckoutAddressRestoreStatus;
}>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STORAGE_PREFIX = "aghbari:checkout-address:v1:";

function validProfileId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

function validAddressId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

export function customerCheckoutAddressStorageKey(profileId: string): string | null {
  return validProfileId(profileId)
    ? STORAGE_PREFIX + encodeURIComponent(profileId)
    : null;
}

export function readPendingCheckoutAddressId(
  pendingSignature: string | null | undefined,
  profileId: string,
): string | null {
  if (!pendingSignature || !validProfileId(profileId)) return null;
  try {
    const signature: unknown = JSON.parse(pendingSignature);
    if (!signature || typeof signature !== "object" || Array.isArray(signature)) return null;
    const row = signature as Record<string, unknown>;
    if (row.profile_id !== profileId) return null;
    if (row.delivery_address_id === null) return "";
    return validAddressId(row.delivery_address_id) ? row.delivery_address_id : null;
  } catch {
    return null;
  }
}

export function persistCustomerCheckoutAddressId(
  storage: CustomerCheckoutAddressStorage,
  profileId: string,
  addressId: string,
): boolean {
  const key = customerCheckoutAddressStorageKey(profileId);
  if (!key || (addressId !== "" && !validAddressId(addressId))) return false;
  const record = JSON.stringify({
    version: 1,
    profileId,
    addressId: addressId || null,
  });
  try {
    storage.setItem(key, record);
    const saved: unknown = JSON.parse(storage.getItem(key) ?? "null");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return false;
    const row = saved as Record<string, unknown>;
    return row.version === 1 && row.profileId === profileId &&
      row.addressId === (addressId || null);
  } catch {
    return false;
  }
}

function readSavedAddressId(
  storage: CustomerCheckoutAddressStorage,
  profileId: string,
): string | null {
  const key = customerCheckoutAddressStorageKey(profileId);
  if (!key) return null;
  try {
    const raw = storage.getItem(key);
    if (raw === null) return null;
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
      storage.removeItem(key);
      return null;
    }
    const row = saved as Record<string, unknown>;
    if (row.version !== 1 || row.profileId !== profileId ||
        (row.addressId !== null && !validAddressId(row.addressId))) {
      storage.removeItem(key);
      return null;
    }
    return typeof row.addressId === "string" ? row.addressId : "";
  } catch {
    try {
      storage.removeItem(key);
    } catch {
      // Malformed or inaccessible recovery data is never trusted.
    }
    return null;
  }
}

export function restoreCustomerCheckoutAddressId(
  storage: CustomerCheckoutAddressStorage,
  profileId: string,
  addresses: readonly CustomerCheckoutAddressOption[],
  pendingSignature?: string | null,
): CustomerCheckoutAddressRestoreResult {
  const pendingAddressId = readPendingCheckoutAddressId(pendingSignature, profileId);
  const addressIds = new Set(addresses.map((address) => address.id).filter(validAddressId));

  if (pendingAddressId !== null) {
    const available = pendingAddressId === "" || addressIds.has(pendingAddressId);
    return {
      addressId: pendingAddressId,
      status: available ? "pending-restored" : "pending-address-unavailable",
    };
  }

  const savedAddressId = readSavedAddressId(storage, profileId);
  if (savedAddressId !== null) {
    if (savedAddressId === "" || addressIds.has(savedAddressId)) {
      return { addressId: savedAddressId, status: "restored" };
    }
    const fallback = addresses.find((address) => address.is_default)?.id ?? addresses[0]?.id ?? "";
    return { addressId: fallback, status: fallback ? "stale" : "empty" };
  }

  const preferred = addresses.find((address) => address.is_default)?.id ?? addresses[0]?.id ?? "";
  return { addressId: preferred, status: preferred ? "defaulted" : "empty" };
}

export function isCustomerCheckoutAddressAllowed(
  addressId: string,
  addresses: readonly CustomerCheckoutAddressOption[],
): boolean {
  if (addressId === "") return true;
  return validAddressId(addressId) && addresses.some((address) => address.id === addressId);
}
