import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { accountVerificationEmail, sendMail } from "@formpilot/shared";
import { pool } from "./db";
import { confirmFormsFor } from "./mail";

/** Every new account gets one workspace it owns. Runs as the table owner, once, at signup. */
export async function createWorkspaceFor(userId: string, name: string) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    if (!(await c.query("select 1 from members where user_id = $1 limit 1", [userId])).rowCount) {
      const ws = await c.query<{ id: string }>("insert into workspaces (name) values ($1) returning id", [`${name}'s workspace`.slice(0, 120)]);
      await c.query("insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')", [ws.rows[0]!.id, userId]);
    }
    await c.query("commit");
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export const auth = betterAuth({
  database: pool,
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
  // Verification is requested at signup but does not block sign-in, so a mail problem never locks anyone out.
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => { await sendMail(process.env.RESEND_API_KEY, process.env.MAIL_FROM, accountVerificationEmail(user.email, url)); },
    afterEmailVerification: async (user) => { await confirmFormsFor(user.id, user.email); },
  },
  plugins: [nextCookies()],
  databaseHooks: { user: { create: { after: async (user) => { await createWorkspaceFor(user.id, user.name || "My"); } } } },
});
