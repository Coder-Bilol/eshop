const path = require("node:path");

const suites = {
  "auth-client": path.join(__dirname, "auth-client.test.cjs"),
  "auth-state": path.join(__dirname, "auth-state.test.cjs"),
  "auth-ui": path.join(__dirname, "auth-ui.test.cjs"),
  catalog: path.join(__dirname, "catalog-ui.test.cjs"),
  "catalog-suggestions": path.join(__dirname, "catalog-suggestions.test.cjs"),
  "cart-client": path.join(__dirname, "cart-client.test.cjs"),
  "cart-merge": path.join(__dirname, "cart-merge.test.cjs"),
  "cart-state": path.join(__dirname, "cart-state.test.cjs"),
  "cart-view": path.join(__dirname, "cart-view.test.cjs"),
  "checkout-auth-gate": path.join(__dirname, "checkout-auth-gate.test.cjs"),
  "checkout-form": path.join(__dirname, "checkout-form.test.cjs"),
  "checkout-state": path.join(__dirname, "checkout-state.test.cjs"),
  "pending-order": path.join(__dirname, "pending-order.test.cjs"),
  "product-detail": path.join(__dirname, "product-detail.test.cjs"),
  "wishlist-client": path.join(__dirname, "wishlist-client.test.cjs"),
  "wishlist-state": path.join(__dirname, "wishlist-state.test.cjs"),
  "wishlist-ui": path.join(__dirname, "wishlist-ui.test.cjs"),
};

async function main() {
  const requested = process.argv.slice(2);
  const selected =
    requested.length === 0 ? Object.keys(suites) : requested.filter((name) => suites[name]);

  if (selected.length === 0) {
    throw new Error(`No storefront test suites matched: ${requested.join(", ") || "(none)"}`);
  }

  const results = [];
  for (const name of selected) {
    const suite = require(suites[name]);
    await suite.run();
    results.push(name);
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        command: "storefront:test",
        status: "ok",
        suites: results,
      },
      null,
      2
    )}\n`
  );
}

main().catch((error) => {
  console.error(error && (error.stack || error.message) ? error.stack || error.message : error);
  process.exitCode = 1;
});
