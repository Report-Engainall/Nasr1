/**
 * Tenant-scoped guard for real-time administrator order alerts.
 * Only real public.orders INSERT events in the active organization qualify.
 */
export interface AdminOrderInsert {
  id: string;
  code: string;
  number: string;
}

const ALERT_TTL_MS = 5 * 60 * 1000;
const STORAGE_PREFIX = "nasr1:admin-order-alert:";
const allowedInitialStatuses = new Set(["new", "pending", "received", "reviewing"]);
const seenInMemory = new Map<string, number>();

function readText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

export function readAdminOrderInsert(payload: unknown, organizationId: string): AdminOrderInsert | null {
  if (!payload || typeof payload !== "object" || !organizationId.trim()) return null;
  const event = payload as Record<string, unknown>;

  if (event.schema !== "public" || event.table !== "orders" || event.eventType !== "INSERT") {
    return null;
  }

  const row = event.new;
  if (!row || typeof row !== "object") return null;
  const order = row as Record<string, unknown>;
  const id = readText(order.id);

  if (!id || readText(order.organization_id) !== organizationId || !allowedInitialStatuses.has(readText(order.status))) {
    return null;
  }

  return {
    id,
    code: readText(order.order_code),
    number: readText(order.order_number),
  };
}

/** Claims each tenant/order pair once for five minutes, including across browser tabs. */
export function claimAdminOrderNotification(
  organizationId: string,
  orderId: string,
  now = Date.now(),
): boolean {
  const organization = readText(organizationId);
  const id = readText(orderId);
  if (!organization || !id || !Number.isFinite(now)) return false;

  const key = organization + ":" + id;
  const memoryAt = seenInMemory.get(key);
  if (memoryAt != null && now >= memoryAt && now - memoryAt < ALERT_TTL_MS) return false;

  const storageKey = STORAGE_PREFIX + key;
  try {
    if (typeof localStorage !== "undefined") {
      const storedAt = Number(localStorage.getItem(storageKey));
      if (Number.isFinite(storedAt) && storedAt > 0 && now >= storedAt && now - storedAt < ALERT_TTL_MS) {
        seenInMemory.set(key, storedAt);
        return false;
      }
      localStorage.setItem(storageKey, String(now));
      pruneStoredAlerts(now);
    }
  } catch {
    // Storage may be disabled or full; in-memory protection remains active.
  }

  seenInMemory.set(key, now);
  pruneMemoryAlerts(now);
  return true;
}

function pruneMemoryAlerts(now: number): void {
  for (const [key, at] of seenInMemory) {
    if (now < at || now - at >= ALERT_TTL_MS) seenInMemory.delete(key);
  }
  while (seenInMemory.size > 500) {
    const oldest = seenInMemory.keys().next().value;
    if (oldest == null) break;
    seenInMemory.delete(oldest);
  }
}

function pruneStoredAlerts(now: number): void {
  if (typeof localStorage === "undefined") return;
  const entries: Array<{ key: string; at: number }> = [];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (!key?.startsWith(STORAGE_PREFIX)) continue;
    const at = Number(localStorage.getItem(key));
    if (!Number.isFinite(at) || now < at || now - at >= ALERT_TTL_MS) {
      localStorage.removeItem(key);
      index--;
      continue;
    }
    entries.push({ key, at });
  }
  entries.sort((left, right) => left.at - right.at);
  while (entries.length > 150) {
    const oldest = entries.shift();
    if (oldest) localStorage.removeItem(oldest.key);
  }
}
