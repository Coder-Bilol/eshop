# Local design preview (fixture only)

This development fixture uses the repository's seeded catalog products and the real catalog/detail query code. Carts live in memory and disappear after restart. Authentication, order placement, payments, production Medusa and database are deliberately not connected. Do not deploy this fixture.

From the repository root, install project dependencies as usual (`npm ci`) or use an existing frontend dependency installation. In one terminal:

```sh
node design/preview/fixture.cjs
```

In another terminal (POSIX shell):

```sh
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://127.0.0.1:3916 \
MEDUSA_INTERNAL_BACKEND_URL=http://127.0.0.1:3916 \
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_fixture \
NEXT_PUBLIC_MEDUSA_SALES_CHANNEL_ID=fixture \
npm --workspace apps/storefront run dev -- --hostname 127.0.0.1 --port 3416
```

Open http://127.0.0.1:3416 in a browser. The values above are fake test identifiers; no credentials are needed. For a production frontend test, set the same values both when running `npm --workspace apps/storefront run build` and when starting the build. Stop both servers using Ctrl+C.
