"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { deleteAccountData } from "@/lib/delete-account";
import { getSession, requireCtx } from "@/lib/session";

export type DeleteState = { error?: string } | undefined;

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
