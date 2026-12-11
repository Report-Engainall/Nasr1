import { supabase } from "./supabase";

export type CustomerReservationStatus = "active" | "cancelled" | "expired" | "converted";

export interface CustomerReservationBranch {
  branchId: string;
  branchName: string;
  holdDurationMinutes: number;
  policyRevision: number;
}

export interface CustomerReservationBranchesSnapshot {
  branches: CustomerReservationBranch[];
  asOf: string;
}

export interface CustomerItemReservation {
  reservationId: string;
  productId: string;
  productName: string;
  itemCode: string;
  branchId: string;
  branchName: string;
  quantity: string;
  unitName: string;
  status: CustomerReservationStatus;
  createdAt: string;
  expiresAt: string;
  linkedOrderId: string | null;
  orderNumber: string | null;
}

export interface CustomerItemReservationsSnapshot {
  reservations: CustomerItemReservation[];
  asOf: string;
}

export interface CreateCustomerItemReservationInput {
  productId: string;
  branchId: string;
  quantity: number;
  unitName: string;
  idempotencyKey: string;
}

export interface CustomerItemReservationCreateResult {
  reservationId: string;
  status: CustomerReservationStatus;
  quantity: string;
  unitName: string;
  expiresAt: string;
  linkedOrderId: string | null;
  idempotentReplay: boolean;
}

export interface CustomerItemReservationCancelResult {
  reservationId: string;
  status: CustomerReservationStatus;
  cancelled: boolean;
}

type JsonObject = Record<string, unknown>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{16,128}$/;
const DECIMAL = /^(?:0|[1-9]\d*)(?:\.\d{1,3})?$/;

function object(value: unknown, label: string): JsonObject {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("أعاد الخادم بنية غير صالحة لـ" + label + ".");
  }
  return value as JsonObject;
}

function uuid(value: unknown, label: string): string {
  if (typeof value !== "string" || !UUID.test(value)) {
    throw new Error("معرّف " + label + " غير صالح في استجابة الخادم.");
  }
  return value;
}

function text(value: unknown, label: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("حقل " + label + " مفقود في استجابة الخادم.");
  }
  return value;
}

function timestamp(value: unknown, label: string): string {
  const result = text(value, label);
  if (!Number.isFinite(Date.parse(result))) {
    throw new Error("تاريخ " + label + " غير صالح في استجابة الخادم.");
  }
  return result;
}

function decimal(value: unknown, label: string): string {
  const result = typeof value === "number" && Number.isFinite(value) ? String(value) : value;
  if (typeof result !== "string" || !DECIMAL.test(result) || Number(result) <= 0) {
    throw new Error("كمية " + label + " غير صالحة في استجابة الخادم.");
  }
  return result;
}

function integer(value: unknown, label: string): number {
  const parsed = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof parsed !== "number" || !Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error("قيمة " + label + " غير صالحة في استجابة الخادم.");
  }
  return parsed;
}

function nullableUuid(value: unknown, label: string): string | null {
  return value === null ? null : uuid(value, label);
}

function reservationStatus(value: unknown): CustomerReservationStatus {
  if (value === "active" || value === "cancelled" || value === "expired" || value === "converted") {
    return value;
  }
  throw new Error("حالة حجز الصنف غير معروفة في استجابة الخادم.");
}

function parseBranch(value: unknown, index: number): CustomerReservationBranch {
  const row = object(value, "الفرع " + (index + 1));
  return {
    branchId: uuid(row.branch_id, "الفرع"),
    branchName: text(row.branch_name, "اسم الفرع"),
    holdDurationMinutes: integer(row.hold_duration_minutes, "مدة الحجز"),
    policyRevision: integer(row.policy_revision, "إصدار سياسة الحجز"),
  };
}

function parseReservation(value: unknown, index: number): CustomerItemReservation {
  const row = object(value, "الحجز " + (index + 1));
  const orderNumber = row.order_number;
  if (orderNumber !== null && typeof orderNumber !== "string" && typeof orderNumber !== "number") {
    throw new Error("مرجع الطلب المرتبط بالحجز غير صالح.");
  }
  if (typeof orderNumber === "string" && !orderNumber.trim()) {
    throw new Error("مرجع الطلب المرتبط بالحجز فارغ.");
  }
  return {
    reservationId: uuid(row.reservation_id, "الحجز"),
    productId: uuid(row.product_id, "الصنف"),
    productName: text(row.product_name, "اسم الصنف"),
    itemCode: text(row.item_code, "رمز الصنف"),
    branchId: uuid(row.branch_id, "الفرع"),
    branchName: text(row.branch_name, "اسم الفرع"),
    quantity: decimal(row.quantity, "الحجز"),
    unitName: text(row.unit_name, "وحدة البيع"),
    status: reservationStatus(row.status),
    createdAt: timestamp(row.created_at, "إنشاء الحجز"),
    expiresAt: timestamp(row.expires_at, "انتهاء الحجز"),
    linkedOrderId: nullableUuid(row.linked_order_id, "الطلب المرتبط"),
    orderNumber: orderNumber === null ? null : String(orderNumber),
  };
}

export function parseCustomerReservationBranches(value: unknown): CustomerReservationBranchesSnapshot {
  const row = object(value, "فروع الحجز");
  if (!Array.isArray(row.branches)) throw new Error("قائمة فروع الحجز غير صالحة.");
  return {
    branches: row.branches.map(parseBranch),
    asOf: timestamp(row.as_of, "قراءة فروع الحجز"),
  };
}

export function parseCustomerItemReservations(value: unknown): CustomerItemReservationsSnapshot {
  const row = object(value, "حجوزات العميل");
  if (!Array.isArray(row.reservations)) throw new Error("قائمة حجوزات العميل غير صالحة.");
  return {
    reservations: row.reservations.map(parseReservation),
    asOf: timestamp(row.as_of, "قراءة حجوزات العميل"),
  };
}

function parseCreateResult(value: unknown): CustomerItemReservationCreateResult {
  const row = object(value, "نتيجة إنشاء الحجز");
  if (typeof row.idempotent_replay !== "boolean") {
    throw new Error("علامة إعادة طلب الحجز غير صالحة.");
  }
  return {
    reservationId: uuid(row.reservation_id, "الحجز"),
    status: reservationStatus(row.status),
    quantity: decimal(row.quantity, "الحجز"),
    unitName: text(row.unit_name, "وحدة البيع"),
    expiresAt: timestamp(row.expires_at, "انتهاء الحجز"),
    linkedOrderId: nullableUuid(row.linked_order_id, "الطلب المرتبط"),
    idempotentReplay: row.idempotent_replay,
  };
}

function parseCancelResult(value: unknown): CustomerItemReservationCancelResult {
  const row = object(value, "نتيجة إلغاء الحجز");
  if (typeof row.cancelled !== "boolean") throw new Error("نتيجة إلغاء الحجز غير صالحة.");
  return {
    reservationId: uuid(row.reservation_id, "الحجز"),
    status: reservationStatus(row.status),
    cancelled: row.cancelled,
  };
}

/** Generates an opaque, cryptographically random key accepted by the reservation RPC. */
export function createCustomerReservationIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || typeof cryptoApi.getRandomValues !== "function") {
    throw new Error("المتصفح لا يدعم إنشاء مفتاح آمن للحجز؛ لم يُرسل أي طلب.");
  }
  const bytes = new Uint8Array(24);
  cryptoApi.getRandomValues(bytes);
  const random = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return "reservation_" + random;
}

function assertIdempotencyKey(value: string): void {
  if (!IDEMPOTENCY_KEY.test(value)) throw new Error("مفتاح منع تكرار العملية غير صالح.");
}

export async function fetchMyCustomerReservationBranches(): Promise<CustomerReservationBranchesSnapshot> {
  const { data, error } = await supabase.rpc("get_my_customer_reservation_branches");
  if (error) throw error;
  return parseCustomerReservationBranches(data);
}

export async function fetchMyCustomerItemReservations(): Promise<CustomerItemReservationsSnapshot> {
  const { data, error } = await supabase.rpc("get_my_customer_item_reservations");
  if (error) throw error;
  return parseCustomerItemReservations(data);
}

export async function createMyCustomerItemReservation(
  input: CreateCustomerItemReservationInput,
): Promise<CustomerItemReservationCreateResult> {
  if (!UUID.test(input.productId) || !UUID.test(input.branchId) ||
      !Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > 10000 ||
      !input.unitName.trim() || input.unitName.length > 40) {
    throw new Error("تحقق من الصنف والفرع والكمية ووحدة البيع قبل الحجز.");
  }
  assertIdempotencyKey(input.idempotencyKey);
  const { data, error } = await supabase.rpc("create_customer_item_reservation", {
    p_product_id: input.productId,
    p_branch_id: input.branchId,
    p_quantity: input.quantity,
    p_unit_name: input.unitName,
    p_idempotency_key: input.idempotencyKey,
  });
  if (error) throw error;
  return parseCreateResult(data);
}

export async function cancelMyCustomerItemReservation(
  reservationId: string,
  idempotencyKey: string,
): Promise<CustomerItemReservationCancelResult> {
  if (!UUID.test(reservationId)) throw new Error("معرّف الحجز المراد إلغاؤه غير صالح.");
  assertIdempotencyKey(idempotencyKey);
  const { data, error } = await supabase.rpc("cancel_my_customer_item_reservation", {
    p_reservation_id: reservationId,
    p_idempotency_key: idempotencyKey,
  });
  if (error) throw error;
  return parseCancelResult(data);
}


export interface CustomerItemReservationLinkResult {
  reservationId: string;
  orderId: string;
  status: "linked";
  expiresAt: string;
}

function parseLinkResult(
  value: unknown,
  expectedReservationId: string,
  expectedOrderId: string,
): CustomerItemReservationLinkResult {
  const row = object(value, "نتيجة ربط الحجز بالطلب");
  const reservationId = uuid(row.reservation_id, "الحجز");
  const orderId = uuid(row.order_id, "الطلب");
  if (reservationId !== expectedReservationId || orderId !== expectedOrderId || row.status !== "linked") {
    throw new Error("لم يؤكد الخادم ربط هذا الحجز بالطلب المحدد.");
  }
  return {
    reservationId,
    orderId,
    status: "linked",
    expiresAt: timestamp(row.expires_at, "انتهاء الحجز المرتبط"),
  };
}

/**
 * The RPC verifies the authenticated customer's order ownership, draft/pending
 * status, reserved product base-unit quantity, and idempotency fingerprint.
 */
export async function linkMyCustomerItemReservationToOrder(
  reservationId: string,
  orderId: string,
  idempotencyKey: string,
): Promise<CustomerItemReservationLinkResult> {
  if (!UUID.test(reservationId) || !UUID.test(orderId)) {
    throw new Error("معرّف الحجز أو الطلب غير صالح.");
  }
  assertIdempotencyKey(idempotencyKey);
  const { data, error } = await supabase.rpc("link_my_customer_item_reservation_to_order", {
    p_reservation_id: reservationId,
    p_order_id: orderId,
    p_idempotency_key: idempotencyKey,
  });
  if (error) throw error;
  return parseLinkResult(data, reservationId, orderId);
}
