"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { deleteAccountData } from "@/lib/delete-account";
import { getSession, requireCtx } from "@/lib/session";

export type DeleteState = { error?: string } | undefined;
export type ActState = { ok?: string; error?: string } | undefined;

const apiError = (e: unknown, fallback: string) => {
  const m = String((e as { body?: { message?: string }; message?: string })?.body?.message ?? (e as Error)?.message ?? "");
  return /invalid password|incorrect/i.test(m) ? "Your current password isn’t right." : fallback;
};
const hasCredential = async (userId: string) =>
  ((await pool.query(`select 1 from account where "userId" = $1 and "providerId" = 'credential' and password is not null limit 1`, [userId])).rowCount ?? 0) > 0;

// ---------- profile ----------
export async function updateName(_: ActState, fd: FormData): Promise<ActState> {
  await requireCtx();
  const name = String(fd.get("name") ?? "").trim();
  if (!name || name.length > 80) return { error: "Use 1 to 80 characters." };
  try { await auth.api.updateUser({ body: { name }, headers: await headers() }); }
  catch { return { error: "Couldn’t save. Try again." }; }
  revalidatePath("/", "layout");
  return { ok: "Saved" };
}

// ---------- password ----------
export async function changePassword(_: ActState, fd: FormData): Promise<ActState> {
  const ctx = await requireCtx();
  const current = String(fd.get("current") ?? ""), next = String(fd.get("next") ?? "");
  if (!(await hasCredential(ctx.userId))) return { error: "This account has no password yet. Add one instead." };
  if (next.length < 8 || next.length > 128) return { error: "Use 8 to 128 characters for the new password." };
  if (next === current) return { error: "Pick a password that’s different from the current one." };
  const hs = await headers();
  // Not revokeOtherSessions here: that swaps this browser's session for a new one, and the page that re-renders
  // after the action would still carry the old cookie and bounce through sign-in. Signing the others out afterwards keeps this one.
  try { await auth.api.changePassword({ body: { currentPassword: current, newPassword: next, revokeOtherSessions: false }, headers: hs }); }
  catch (e) { return { error: apiError(e, "Couldn’t change the password. Try again.") }; }
  if (fd.get("others") === "on") await auth.api.revokeOtherSessions({ headers: hs }).catch(() => {});
  revalidatePath("/account");
  return { ok: "Password changed" };
}

/** For accounts that so far only sign in with Google: adds a password so email sign-in works too. */
export async function addPassword(_: ActState, fd: FormData): Promise<ActState> {
  const ctx = await requireCtx();
  const next = String(fd.get("next") ?? "");
  if (await hasCredential(ctx.userId)) return { error: "This account already has a password." };
  if (next.length < 8 || next.length > 128) return { error: "Use 8 to 128 characters." };
  try { await auth.api.setPassword({ body: { newPassword: next }, headers: await headers() }); }
  catch { return { error: "Couldn’t add the password. Try again." }; }
  revalidatePath("/account");
  return { ok: "Password added" };
}

// ---------- sessions ----------
export async function revokeSession(id: string): Promise<void> {
  await requireCtx();
  const hs = await headers();
  const current = (await getSession())?.session.id;
  const s = (await auth.api.listSessions({ headers: hs })).find((x) => x.id === id);
  if (!s || s.id === current) return; // tokens never leave the server, and you can’t sign yourself out from here
  await auth.api.revokeSession({ body: { token: s.token }, headers: hs });
  revalidatePath("/account");
}
export async function revokeOtherSessions(): Promise<void> {
  await requireCtx();
  await auth.api.revokeOtherSessions({ headers: await headers() });
  revalidatePath("/account");
}

// ---------- plan ----------
/** Billing isn’t switched on yet, so an upgrade is a request: we note the plan and email when billing opens. Nothing is charged. */
export async function requestUpgrade(plan: "pro" | "business"): Promise<void> {
  const ctx = await requireCtx();
  if (plan !== "pro" && plan !== "business") return;
  if (ctx.plan === plan || ctx.plan === "business") return;
  await pool.query("insert into waitlist (email, plan) values (lower($1), $2) on conflict (email) do update set plan = excluded.plan", [ctx.email, plan]);
  revalidatePath("/account");
}
export async function withdrawUpgrade(): Promise<void> {
  const ctx = await requireCtx();
  await pool.query("delete from waitlist where email = lower($1)", [ctx.email]);
  revalidatePath("/account");
}

// ---------- delete ----------
// Wrong-password guesses per account, so a stolen session cannot be used to brute-force the password here.
const misses = new Map<string, number[]>();
const FRESH_MS = 24 * 3600 * 1000;

export async function deleteAccount(_: DeleteState, fd: FormData): Promise<DeleteState> {
  const ctx = await requireCtx();
  if (String(fd.get("email") ?? "").trim().toLowerCase() !== ctx.email.toLowerCase()) return { error: "Type your account email exactly to confirm." };

  const cred = (await pool.query<{ password: string | null }>(`select password from account where "userId" = $1 and "providerId" = 'credential' limit 1`, [ctx.userId])).rows[0];
  if (cred?.password) {
    const recent = (misses.get(ctx.userId) ?? []).filter((t) => Date.now() - t < 15 * 60_000);
    if (recent.length >= 5) return { error: "Too many wrong passwords. Try again in 15 minutes." };
    const password = String(fd.get("password") ?? "");
    if (!password) return { error: "Enter your password to confirm." };
    const ok = await (await auth.$context).password.verify({ hash: cred.password, password });
    if (!ok) { misses.set(ctx.userId, [...recent, Date.now()]); return { error: "That password isn’t right." }; }
    misses.delete(ctx.userId);
  } else {
    // Signed in with Google only: there is no password to ask for, so require a recent sign-in instead.
    const s = await getSession();
    if (!s || Date.now() - new Date(s.session.createdAt).getTime() > FRESH_MS) return { error: "For your safety, sign out and sign in again, then delete your account." };
  }

  try { await deleteAccountData(ctx.userId, ctx.email); }
  catch (e) { console.error("account deletion failed", (e as Error).message); return { error: "Couldn’t delete the account. Nothing was removed. Try again, or contact us." }; }

  // The session row is gone with the user. Clear the browser’s copy too.
  const jar = await cookies();
  for (const c of jar.getAll()) if (c.name.includes("better-auth")) jar.delete(c.name);
  redirect("/login?deleted=1");
}
