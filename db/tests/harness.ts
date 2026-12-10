import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { migrate } from "../scripts/migrate-lib";

type Q = (text: string, params?: unknown[]) => Promise<pg.QueryResult>;
export interface TestDb {
  owner: Q;
  asUser(userId: string | null, fn: (q: Q) => Promise<void>): Promise<void>;
  asWorker(fn: (q: Q) => Promise<void>): Promise<void>;
  stop(): Promise<void>;
}

export async function startTestDb(): Promise<TestDb> {
  const dir = mkdtempSync(join(tmpdir(), "fp-pg-"));
  const port = 55000 + Math.floor(Math.random() * 4000);
  const server = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "pw", port, persistent: false, onLog: () => {}, onError: () => {} });
  await server.initialise();
  await server.start();
  const url = `postgres://postgres:pw@localhost:${port}/postgres`;
  await migrate(url);
  const pool = new pg.Pool({ connectionString: url, max: 4 });

  // Each call runs in its own transaction with a role switch, then rolls back so tests never leak state.
  const scoped = async (setup: (c: pg.PoolClient) => Promise<void>, fn: (q: Q) => Promise<void>) => {
    const c = await pool.connect();
    try {
      await c.query("begin");
      await setup(c);
      await fn((text, params) => c.query(text, params as never));
    } finally {
      await c.query("rollback").catch(() => {});
      c.release();
    }
  };

  return {
    owner: (text, params) => pool.query(text, params as never),
    asUser: (userId, fn) => scoped(async (c) => {
      await c.query("set local role app_user");
      await c.query("select set_config('app.user_id', $1, true)", [userId ?? ""]);
    }, fn),
    asWorker: (fn) => scoped(async (c) => { await c.query("set local role worker"); }, fn),
    stop: async () => { await pool.end(); await server.stop(); rmSync(dir, { recursive: true, force: true }); },
  };
}
