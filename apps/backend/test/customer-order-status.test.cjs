const assert = require("node:assert/strict");
const { test } = require("node:test");
const { GET } = require("../src/api/store/checkout/orders/[id]/route");

test("customer order link reflects the recorded payment and only serves its owner", async () => {
  const id = "order_unit";
  const order = {
    id, customer_id: "buyer", status: "pending", currency_code: "rub",
    metadata: { checkout_state: "pending_payment", pending_payment_expires_at: "2099-01-01T00:00:00Z" },
    payment_collections: [{
      id: "paycol_example", status: "completed", captured_amount: 200,
      payments: [{ id: "pay_example", payment_collection_id: "paycol_example", captured_at: new Date(), captured_amount: 200 }],
    }],
  };
  async function read(actor) {
    const res = {
      setHeader(key, value) { assert.equal(key, "Cache-Control"); assert.match(value, /no-store/); },
      json(body) { return body; }, sendStatus(status) { return status; },
    };
    const scope = { resolve: () => ({ graph: async ({ filters }) => {
      assert.deepEqual(filters, { id, customer_id: actor.actor_id });
      return { data: [order] };
    } }) };
    return GET({ auth_context: actor, params: { id }, scope }, res);
  }
  assert.equal(await read(undefined), 401);
  assert.equal(await read({ actor_type: "customer", actor_id: "another" }), 404);
  const buyer = { actor_type: "customer", actor_id: "buyer" };
  assert.deepEqual(await read(buyer), {
    order_id: id, status: "paid", expires_at: order.metadata.pending_payment_expires_at, manual_transfer: null,
  });
  order.payment_collections = [];
  order.metadata.pending_payment_expires_at = "2000-01-01T00:00:00Z";
  assert.equal((await read(buyer)).status, "expired");
});
