const assert = require("node:assert/strict");
const { chromium } = require("playwright");

// Called while the backend acceptance fixture owns the order and its Admin.
async function openAdminBrowser(origin, email, password) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const channel = process.env.PLAYWRIGHT_CHANNEL || "msedge";
  const browser = await chromium.launch({ channel });
  try {
    const context = await browser.newContext({ locale: "en-US" });
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.origin === origin ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    await page.goto(origin + "/app/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(url => url.origin === origin && !url.pathname.endsWith("/login"));
    return {
      close: () => browser.close(),
      async check(id, state) {
        let section = "order detail";
        try {
          const [response] = await Promise.all([
            page.waitForResponse(r => new URL(r.url()).pathname === "/admin/orders/" + id && r.ok()),
            page.goto(origin + "/app/orders/" + id),
          ]);
          const { order } = await response.json();
          assert.equal(order.id, id);
          assert.equal(order.metadata.checkout_state, state);
          const nativeStatus = { completed: "completed", refunded: "completed", canceled: "canceled" }[state] || "pending";
          assert.equal(order.status, nativeStatus);
          const detail = page.locator("body");
          await page.getByRole("heading", { name: "#" + order.display_id, exact: true }).waitFor();
          if (state === "canceled") {
            assert.equal(order.status, "canceled");
            await page.getByText("Canceled", { exact: true }).first().waitFor();
          } else {
            section = "buyer and items";
            for (const field of [
              order.email, order.shipping_address.first_name, order.shipping_address.city,
              order.shipping_address.phone, order.items[0].title,
            ]) {
              assert.ok(field && (await detail.innerText()).includes(field), "Missing rendered contact, address or product");
            }
            assert.ok(Number(order.total) > 0);
            section = "order total";
            const total = new Intl.NumberFormat("en-US", {
              style: "currency", currency: order.currency_code, currencyDisplay: "narrowSymbol",
            }).format(order.total);
            const totalRow = page.getByText("Total After Discount", { exact: true }).locator("..");
            await totalRow.getByText(total, { exact: true }).waitFor();
            section = "shipping method";
            await page.getByText("Shipping Subtotal", { exact: true }).first().click();
            await page.getByText(order.shipping_methods[0].name, { exact: true }).first().waitFor();
            section = "payment status";
            if (state === "pending_payment") assert.ok(["not_paid", "awaiting"].includes(order.payment_status));
            else assert.equal(order.payment_status, state === "refunded" ? "refunded" : "captured");
            const paymentLabel = order.payment_status.replaceAll("_", " ");
            await page.getByText(paymentLabel[0].toUpperCase() + paymentLabel.slice(1), { exact: true }).first().waitFor();
          }
          section = "native order status";
          const jsonSection = page.getByRole("heading", { name: "JSON", exact: true }).locator("../..");
          await jsonSection.getByRole("button").click();
          const drawer = page.getByRole("dialog");
          const status = drawer.getByText("status", { exact: true });
          await status.waitFor();
          const row = status.locator('xpath=ancestor::*[contains(@class, "w-rjv-line")][1]');
          assert.ok((await row.innerText()).includes(nativeStatus));
          await page.keyboard.press("Escape");
          section = "checkout metadata";
          await page.locator('a[href$="/metadata/edit"]').click();
          const checkMetadata = async (key, value) => {
            const input = page.locator('input[placeholder="Key"][value="' + key + '"]');
            await input.waitFor();
            const name = await input.getAttribute("name");
            const field = page.locator('input[name="' + name.replace(/\.key$/, ".value") + '"]');
            assert.equal(await field.inputValue(), value);
          };
          await checkMetadata("checkout_state", state);
          if (state !== "canceled") await checkMetadata("checkout_payment_method", "personal_request");
          process.stdout.write("ADMIN_BROWSER_STATE_OK=" + state + "\n");
        } catch (error) {
          throw new Error("Admin browser check failed at " + state + ", " + section + " (" + error.name + ")");
        }
      },
    };
  } catch (error) {
    await browser.close();
    throw new Error("Admin browser check failed at login (" + error.name + ")");
  }
}

module.exports = { openAdminBrowser };
