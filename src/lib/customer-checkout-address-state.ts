export type CustomerAddressListState = "unavailable" | "loading" | "error" | "empty" | "ready";

export function getCustomerAddressListState(input: {
  available: boolean;
  loading: boolean;
  loaded: boolean;
  error?: string | null;
  count: number;
}): CustomerAddressListState {
  if (!input.available) return "unavailable";
  if (input.loading) return "loading";
  if (typeof input.error === "string" && input.error.trim().length > 0) return "error";
  if (!input.loaded) return "loading";
  if (!Number.isSafeInteger(input.count) || input.count < 0) return "error";
  return input.count === 0 ? "empty" : "ready";
}
