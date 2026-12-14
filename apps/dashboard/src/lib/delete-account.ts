import "server-only";
import { pool } from "./db";

/**
 * Permanently removes a person and everything that belongs only to them, in one transaction.
 * Runs as the table owner on purpose: the dashboard's restricted role cannot delete workspaces or users.
 *
 * - A workspace the person is the only member of is deleted, and the database cascades that to its forms,
 *   submissions, usage counters, API keys, audit log, label corrections, suppressions and mail log.
 * - A workspace shared with other people stays; only this person's membership goes (with the user row).
 * - Their sessions, sign-in accounts and API tokens go with the user row.
 */
export async function deleteAccountData(userId: string, email: string): Promise<{ workspaces: number }> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const ws = await c.query(
      `delete from workspaces w
        where w.id in (select workspace_id from members where user_id = $1)
          and not exists (select 1 from members m where m.workspace_id = w.id and m.user_id <> $1)`,
      [userId]);
    await c.query("delete from waitlist where email = lower($1)", [email]);
    await c.query("delete from verification where identifier = $1 or identifier = lower($1)", [email]);
    const u = await c.query(`delete from "user" where id = $1`, [userId]);
    if (u.rowCount !== 1) throw new Error("account not found");
    await c.query("commit");
    return { workspaces: ws.rowCount ?? 0 };
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
