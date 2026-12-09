import assert from "node:assert/strict";
import type { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { runPendingOrderSmoke } from "./smoke-pending-order";

export default async function smokeOrderLifecycleAcceptance(args: ExecArgs) {
  const message = "Set DATABASE_URL to a migrated, seeded, disposable local PostgreSQL database named task057_<id>.";
  const config = args.container.resolve(ContainerRegistrationKeys.CONFIG_MODULE);
  const url = URL.parse(config.projectConfig.databaseUrl ?? "");
  assert.ok(url && ["postgres:", "postgresql:"].includes(url.protocol), message);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && !url.search, message);
  const databaseName = url.pathname.slice(1);
  assert.match(databaseName, /^task057_[a-z0-9_]+$/, message);
  const pg = args.container.resolve(ContainerRegistrationKeys.PG_CONNECTION);
  const result = await pg.raw("select current_database() as name");
  assert.equal(result.rows[0]?.name, databaseName, message);
  return runPendingOrderSmoke(args, true);
}
