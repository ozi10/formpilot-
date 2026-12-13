import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { accountVerificationEmail, resetPasswordEmail, sendMail } from "@formpilot/shared";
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
  // The Amplify address keeps working next to the custom domain, so existing links, sessions and connectors do not break.
  trustedOrigins: ["https://fillin-app.amplify.app"],
  emailAndPassword: {
    enabled: true, minPasswordLength: 8, maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 3600,
    sendResetPassword: async ({ user, url }) => { await sendMail(process.env.RESEND_API_KEY, process.env.MAIL_FROM, resetPasswordEmail(user.email, url)); },
  },
  // Google and GitHub switch on when their keys are set. A person who signs in with Google using the email of an existing account lands in that account.
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } } : {}),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET ? { github: { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET } } : {}),
  },
  account: { accountLinking: { enabled: true, trustedProviders: ["google", "github"] } },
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
