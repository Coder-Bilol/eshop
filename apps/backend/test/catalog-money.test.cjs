const assert = require("node:assert/strict");
const { test } = require("node:test");
const { normalizeVariant } = require("../src/catalog/canonical");
const { projectWishlistProduct } = require("../src/wishlist/service");
const { kopecksToRub } = require("../src/money/rub");

test("demo seed, catalog and wishlist preserve RUB to the kopeck", () => {
  const seedPrice = kopecksToRub(249095);
  assert.equal(seedPrice, 2490.95);
  const variant = normalizeVariant({
    id: "v", sku: "V", prices: [{ amount: String(seedPrice), currency_code: "rub" }],
  });
  assert.equal(variant.availability.is_sellable, true);
  assert.deepEqual(variant.price, { amount: 249095, currency_code: "RUB" });
  const product = { status: "published", category: { is_active: true }, variants: [variant] };
  assert.deepEqual(projectWishlistProduct(product).price, variant.price);
  for (const prices of [[], [{ amount: 1, currency_code: "usd" }], [{ amount: 1.001, currency_code: "rub" }]]) {
    assert.equal(normalizeVariant({ id: "v", sku: "V", prices }).availability.reason, "missing_price");
  }
});
