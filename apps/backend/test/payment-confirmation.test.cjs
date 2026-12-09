const assert = require("node:assert/strict");
const { test } = require("node:test");
const { Modules, ContainerRegistrationKeys } = require("@medusajs/framework/utils");
const { sendPaymentConfirmation } = require("../src/order-lifecycle/payment-confirmation");
const retryEmails = require("../src/jobs/retry-payment-emails").default;

test("manual payment confirmation follows native capture and retries a failed email once", async () => {
  process.env.ORDER_STOREFRONT_ORIGIN = "https://store.example.test";
  process.env.EMAIL_PROVIDER = "sendgrid";
  const order = {
    id: "order_example", status: "pending", currency_code: "rub",
    metadata: { checkout_state: "paid", checkout_payment_method: "personal_request" },
    payment_collections: [],
  };
  let row;
  let available = false;
  let attempts = 0;
  let sends = 0;
  const services = {
    [Modules.LOCKING]: { execute: (_, work) => work() },
    [ContainerRegistrationKeys.QUERY]: { graph: async () => ({ data: [order] }) },
    [Modules.ORDER]: { retrieveOrder: async () => ({ email: "customer@example.test" }) },
    [Modules.NOTIFICATION]: {
      listNotifications: async filter => row && (!filter.status || row.status === filter.status) ? [row] : [],
      createNotifications: async n => {
        assert.equal(n.idempotency_key, "manual-transfer-paid:order_example");
        assert.equal(n.to, "customer@example.test");
        assert.match(n.content.html, /href="https:\/\/store\.example\.test\/orders\/order_example"/);
        if (row) assert.equal(n.id, row.id);
        attempts++;
        row = { ...n, id: "noti_example", status: available ? "success" : "failure" };
        if (!available) throw new Error("transport failure");
        sends++;
      },
    },
  };
  const container = { resolve: name => services[name] };
  await sendPaymentConfirmation(container, order.id);
  assert.equal(attempts, 0);
  order.payment_collections = [{ id: "pay_col_1", payments: [{ id: "pay_1", captured_amount: 500 }] }];
  await assert.rejects(sendPaymentConfirmation(container, order.id), /delivery failed/);
  available = true;
  await retryEmails(container);
  await sendPaymentConfirmation(container, order.id);
  await retryEmails(container);
  assert.equal(attempts, 2);
  assert.equal(sends, 1);
  row = undefined;
  order.status = "canceled";
  await sendPaymentConfirmation(container, order.id);
  assert.equal(sends, 1);
});
