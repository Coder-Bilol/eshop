import type { MedusaContainer } from "@medusajs/framework/types";
import { Modules } from "@medusajs/framework/utils";
import { loadNativeLifecycleOrder, nativeLifecycleSnapshot } from "./native-order";
import { hasCapturedPayment, isCumulativeFullRefund } from "./projection";

export const paidEmailTemplate = "manual-transfer-paid";

export async function sendPaymentConfirmation(container: MedusaContainer, orderId: string) {
  const key = `${paidEmailTemplate}:${orderId}`;
  const notifications = container.resolve(Modules.NOTIFICATION);
  // Serialize delivery attempts only. Payment confirmation is already committed.
  await container.resolve(Modules.LOCKING).execute(key, async () => {
    const [existing] = await notifications.listNotifications({
      resource_type: "order", resource_id: orderId, template: paidEmailTemplate,
    });
    // A pending attempt might already have reached the email provider.
    if (existing && existing.status !== "failure") return;

    const order = await loadNativeLifecycleOrder(container, orderId);
    const payments = nativeLifecycleSnapshot(order).payment_collections ?? [];
    if (order.status === "canceled" || order.metadata?.checkout_payment_method !== "personal_request" ||
        !["paid", "processing", "completed"].includes(String(order.metadata.checkout_state)) ||
        !payments.some(hasCapturedPayment) || isCumulativeFullRefund(payments)) return;

    const { email } = await container.resolve(Modules.ORDER).retrieveOrder(orderId, { select: ["email"] });
    if (!email) throw new Error("Payment confirmation requires an order contact email.");
    const url = new URL(`/orders/${encodeURIComponent(orderId)}`, process.env.ORDER_STOREFRONT_ORIGIN);
    const notification = {
      // On retry Medusa updates the failed notification by its original row ID.
      ...(existing ? { id: existing.id } : {}),
      to: email,
      channel: "email",
      resource_type: "order",
      resource_id: orderId,
      template: paidEmailTemplate,
      idempotency_key: key,
      content: {
        subject: "Оплата заказа подтверждена",
        html: `<p>Магазин получил перевод и подтвердил оплату вашего заказа.</p><p><a href="${url.href}">Открыть заказ</a></p>`,
      },
    };
    try {
      await notifications.createNotifications(notification);
    } catch {
      // Provider errors may contain the recipient's address.
      throw new Error("Payment confirmation email delivery failed.");
    }
  });
}
