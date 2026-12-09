import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { MedusaError } from "@medusajs/framework/utils";
import { readOrderManualTransfer } from "../../../../../checkout/manual-transfer";
import { loadNativeLifecycleOrder, readNativeLifecycleState } from "../../../../../order-lifecycle/native-order";

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  const actor = req.auth_context;
  if (actor?.actor_type !== "customer" || !actor.actor_id) {
    return res.sendStatus(401);
  }
  try {
    const order = await loadNativeLifecycleOrder(req.scope, req.params.id, actor.actor_id);
    const { state, expired } = readNativeLifecycleState(order);
    const deadline = order.metadata?.pending_payment_expires_at;
    const expiresAt = typeof deadline === "string" && Number.isFinite(Date.parse(deadline)) ? deadline : null;
    const pastDeadline = state === "pending_payment" && expiresAt !== null && Date.parse(expiresAt) <= Date.now();
    const status = expired || pastDeadline ? "expired" : state;
    return res.json({
      order_id: order.id,
      status,
      expires_at: expiresAt,
      manual_transfer: status === "pending_payment" ? readOrderManualTransfer(order) : null,
    });
  } catch (error) {
    if (error instanceof MedusaError && error.type === MedusaError.Types.NOT_FOUND) {
      return res.sendStatus(404);
    }
    return res.sendStatus(500);
  }
}
