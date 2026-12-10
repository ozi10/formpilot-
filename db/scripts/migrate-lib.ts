import pg from "pg";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

/** Applies db/migrations/*.sql in name order, once each, each inside a transaction. */
export async function migrate(connectionString: string): Promise<string[]> {
  const c = new pg.Client({ connectionString });
  await c.connect();
  const applied: string[] = [];
  try {
    await c.query("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())");
    const done = new Set((await c.query("select name from schema_migrations")).rows.map((r) => r.name as string));
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
      if (done.has(file)) continue;
      await c.query("begin");
      try {
        await c.query(readFileSync(join(dir, file), "utf8"));
        await c.query("insert into schema_migrations(name) values ($1)", [file]);
        await c.query("commit");
        applied.push(file);
      } catch (e) {
        await c.query("rollback");
        throw new Error(`migration ${file} failed: ${(e as Error).message}`);
      }
    }
  } finally {
    await c.end();
  }
  return applied;
}
