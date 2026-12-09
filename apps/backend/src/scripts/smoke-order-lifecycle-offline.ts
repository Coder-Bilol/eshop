import assert from "node:assert/strict";
import { assertNativeLifecyclePrecondition, loadNativeLifecycleOrder, nativeLifecycleSnapshot, type NativeLifecycleOrder } from "../order-lifecycle/native-order";
import { projectOrderLifecycle } from "../order-lifecycle/projection";
import { readOrderManualTransfer, snapshotManualTransfer } from "../checkout/manual-transfer";

async function main() {
  const order: NativeLifecycleOrder = {
    id: "order_offline", status: "pending", currency_code: "rub",
    metadata: { checkout_state: "pending_payment", pending_payment_expires_at: "2099-01-01T00:00:00Z" },
    payment_collections: [{ id: "paycol_offline", status: "completed", payments: [{
      id: "pay_offline", payment_collection_id: "paycol_offline", captured_at: "2026-01-01T00:00:00Z",
      captures: [{ amount: 100 }], refunds: [],
    }] }],
  };
  assert.throws(() => assertNativeLifecyclePrecondition({ ...order, status: "canceled" }, "payment"));
  assert.throws(() => assertNativeLifecyclePrecondition({ ...order, status: "completed" }, "payment"));
  assert.throws(() => assertNativeLifecyclePrecondition(order, "payment"));
  assert.doesNotThrow(() => assertNativeLifecyclePrecondition(order, "fulfillment"));
  const paid = nativeLifecycleSnapshot(order);
  assert.equal(projectOrderLifecycle({ snapshot: paid, event: { order_id: order.id, event: "payment_marked_paid" } }).state, "paid");
  const completed = nativeLifecycleSnapshot({ ...order, status: "completed", fulfillments: [{ id: "ful_offline" }] });
  assert.equal(projectOrderLifecycle({ snapshot: completed, event: { order_id: order.id, event: "order_completed" } }).state, "completed");
  const refunded = structuredClone(order);
  refunded.payment_collections![0].payments![0].refunds = [{ amount: 100 }];
  assert.equal(projectOrderLifecycle({ snapshot: nativeLifecycleSnapshot(refunded), event: { order_id: order.id, event: "payment_refunded" } }).state, "refunded");
  assert.equal(projectOrderLifecycle({ snapshot: nativeLifecycleSnapshot({ ...refunded, status: "canceled" }), event: { order_id: order.id, event: "payment_refunded" } }).state, "canceled");
  let requested: any;
  const container = { resolve: () => ({ graph: async (input: any) => { requested = input; return { data: [order] }; } }) } as any;
  assert.equal(await loadNativeLifecycleOrder(container, order.id), order);
  assert.equal(requested.entity, "order");
  assert(requested.fields.includes("payment_collections.payments.captured_at"));
  assert(!requested.fields.includes("payment_collections.payments.status"));
  const originalPhone = process.env.MANUAL_SBP_PHONE;
  try {
    delete process.env.MANUAL_SBP_PHONE;
    assert.equal(snapshotManualTransfer(125_000, "rub"), null);
    process.env.MANUAL_SBP_PHONE = "+70000000001";
    assert.equal(snapshotManualTransfer(0, "rub"), null);
    assert.equal(snapshotManualTransfer(125_000, "usd"), null);
    const saved = snapshotManualTransfer(125_000, "rub");
    assert.deepEqual(saved, { phone: "+70000000001", amount: 125_000, currency_code: "RUB" });
    const unpaid: NativeLifecycleOrder = {
      ...order, total: 125_000,
      metadata: { ...order.metadata, checkout_payment_method: "personal_request", checkout_manual_transfer: saved },
      payment_collections: [{ status: "not_paid", currency_code: "rub", amount: 125_000 }],
    };
    process.env.MANUAL_SBP_PHONE = "+70000000002";
    assert.deepEqual(readOrderManualTransfer(unpaid), saved);
    assert.equal(readOrderManualTransfer(unpaid, new Date("2099-01-01")), null);
    assert.equal(readOrderManualTransfer({ ...unpaid, metadata: order.metadata }), null);
    assert.equal(readOrderManualTransfer({ ...unpaid, total: 99 }), null);
    assert.equal(readOrderManualTransfer({ ...unpaid, status: "canceled" }), null);
    assert.equal(readOrderManualTransfer({ ...unpaid, metadata: { ...unpaid.metadata, checkout_state: "paid" } }), null);
    assert.equal(readOrderManualTransfer({ ...unpaid, payment_collections: [{
      ...unpaid.payment_collections![0], payments: [{ captured_at: new Date() }],
    }] }), null);
    await assert.rejects(loadNativeLifecycleOrder(container, order.id, "another_customer"));
    assert.deepEqual(requested.filters, { id: order.id, customer_id: "another_customer" });
  } finally {
    if (originalPhone === undefined) delete process.env.MANUAL_SBP_PHONE;
    else process.env.MANUAL_SBP_PHONE = originalPhone;
  }
  console.log(JSON.stringify({ status: "ok", sourceBoundary: "project-lifecycle-with-controlled-native-records", runtimeVerified: false }));
}
void main().catch((error) => { console.error(error); process.exitCode = 1; });
