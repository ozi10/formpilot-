import "server-only";
import { sendMail, signToken, verificationEmail } from "@formpilot/shared";

export const authSecret = () => process.env.BETTER_AUTH_SECRET ?? "";

/** Emails a signed confirm link to the address. Never throws; the caller reports whether it went out. */
export async function sendVerification(formId: string, email: string, formName: string): Promise<boolean> {
  if (!authSecret()) return false;
  const token = await signToken(authSecret(), { f: formId, e: email.toLowerCase() });
  const base = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return sendMail(process.env.RESEND_API_KEY, process.env.MAIL_FROM, verificationEmail(email, formName, `${base}/verify/${token}`));
}
