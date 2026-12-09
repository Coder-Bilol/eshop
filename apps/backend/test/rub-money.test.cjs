const assert = require("node:assert/strict");
const { test } = require("node:test");
const { BigNumber } = require("@medusajs/framework/utils");
const { rubToKopecks, kopecksToRub } = require("../src/money/rub");
const { projectShippingOptionTariff } = require("../src/checkout/delivery-tariffs");

test("native RUB decimals convert to integer kopecks without rounding", () => {
  for (const value of [123.45, "123.4500", { value: "123.45" }, new BigNumber("123.45")]) {
    assert.equal(rubToKopecks(value), 12345);
  }
  assert.equal(rubToKopecks(0.29), 29);
  assert.equal(kopecksToRub(12345), 123.45);
  assert.equal(kopecksToRub(0), 0);
  for (const value of [null, true, {}, "", "1.001", -1, NaN, Infinity, "90071992547409.92"]) {
    assert.throws(() => rubToKopecks(value), RangeError);
  }
  for (const value of [1.2, -1, NaN, Number.MAX_SAFE_INTEGER + 1, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => kopecksToRub(value), RangeError);
  }
});

test("store checkout tariffs project native rubles to kopecks", () => {
  const tariff = amount => projectShippingOptionTariff([{ currency_code: "rub", amount }]);
  assert.deepEqual(tariff(0), { amount: 0, currency_code: "RUB" });
  assert.deepEqual(tariff("123.45"), { amount: 12345, currency_code: "RUB" });
  assert.equal(tariff("123.456"), null);
  assert.equal(tariff(undefined), null);
});
