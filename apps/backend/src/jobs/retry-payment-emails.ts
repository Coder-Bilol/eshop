import type { MedusaContainer } from "@medusajs/framework/types";
import { Modules } from "@medusajs/framework/utils";
import { paidEmailTemplate, sendPaymentConfirmation } from "../order-lifecycle/payment-confirmation";

export const config = { name: "retry-payment-emails", schedule: "*/15 * * * *" };

export default async function retryPaymentEmails(container: MedusaContainer) {
  if (process.env.EMAIL_PROVIDER !== "sendgrid") return;
  const filters = { resource_type: "order", template: paidEmailTemplate, status: "failure" };
  const notifications = container.resolve(Modules.NOTIFICATION);
  // Collect IDs before sending: successful retries leave the filtered result set.
  const ids: string[] = [];
  const pageSize = 100;
  for (let skip = 0; ; skip += pageSize) {
    const page = await notifications.listNotifications(filters, { skip, take: pageSize, order: { id: "ASC" } });
    for (const row of page) if (row.resource_id && row.status === "failure") ids.push(row.resource_id);
    if (page.length < pageSize) break;
  }
  let failed = false;
  for (const id of ids) {
    try { await sendPaymentConfirmation(container, id); }
    catch { failed = true; }
  }
  if (failed) throw new Error("Some payment confirmations still await email delivery.");
}
