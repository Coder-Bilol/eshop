import { nativeLifecycleSnapshot, type NativeLifecycleOrder } from "../order-lifecycle/native-order";
import { hasCapturedPayment } from "../order-lifecycle/projection";
import { rubToKopecks } from "../money/rub";

export type ManualTransfer = { phone: string; amount: number; currency_code: "RUB" };

function validPhone(value: unknown): value is string {
  return typeof value === "string" && /^\+7\d{10}$/.test(value);
}

export function snapshotManualTransfer(nativeAmount: unknown, currency: string, storePhone: unknown): ManualTransfer | null {
  const phone = typeof storePhone === "string" ? storePhone.trim() : null;
  if (!validPhone(phone) || currency.toUpperCase() !== "RUB") return null;
  try {
    const amount = rubToKopecks(nativeAmount);
    return amount > 0 ? { phone, amount, currency_code: "RUB" } : null;
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return null;
  }
}

export function readOrderManualTransfer(order: NativeLifecycleOrder, now = new Date()): ManualTransfer | null {
  const metadata = order.metadata;
  if (order.status !== "pending" || metadata?.checkout_state !== "pending_payment" ||
      metadata.checkout_payment_method !== "personal_request" || metadata.checkout_expiry_origin ||
      !(Date.parse(String(metadata.pending_payment_expires_at)) > now.getTime())) return null;

  const saved = metadata.checkout_manual_transfer;
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return null;
  const { phone, amount, currency_code } = saved as Partial<ManualTransfer>;
  if (!validPhone(phone) || typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0 ||
      currency_code !== "RUB" || order.currency_code.toUpperCase() !== currency_code ||
      order.payment_collections?.length !== 1) return null;

  const [collection] = order.payment_collections;
  if (collection.status !== "not_paid" || collection.currency_code?.toUpperCase() !== currency_code) return null;
  try {
    if (rubToKopecks(order.total) !== amount || rubToKopecks(collection.amount) !== amount) return null;
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return null;
  }
  const current = nativeLifecycleSnapshot(order);
  if (current.fulfillment_id || current.payment_collections?.some(hasCapturedPayment)) return null;
  return { phone, amount, currency_code };
}
