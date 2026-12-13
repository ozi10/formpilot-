import "server-only";
import { Pool, type PoolClient } from "pg";

const g = globalThis as unknown as { __fpPool?: Pool };
/** One pool per server process (survives dev hot reloads). */
export const pool = (g.__fpPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));

/**
 * Runs `fn` as the signed-in user: inside one transaction, switched to the restricted `app_user`
 * role with the user id set, so Postgres row level security decides what `fn` can see or change.
 * Never query tenant tables through `pool` directly.
 */
export async function withUser<T>(userId: string, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const t0 = performance.now();
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role app_user");
    await c.query("select set_config('app.user_id', $1, true)", [userId]);
    const out = await fn(c);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
    const ms = Math.round(performance.now() - t0);
    if (ms > 400) console.warn(JSON.stringify({ slow_db_ms: ms, fn: fn.name || "anonymous" })); // shows up in the app logs, and in Sentry once it is connected
  }
}
