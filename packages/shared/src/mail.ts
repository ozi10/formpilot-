import { reportError } from "./report";
/** Email building and sending, shared by the dashboard (verification) and the submit API (lead alerts). */

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return { key, sig: await crypto.subtle.sign("HMAC", key, enc.encode(data)) };
}

/** A signed, expiring token. Carries no secrets and needs no table. */
export async function signToken(secret: string, payload: Record<string, unknown>, ttlMs = 7 * 24 * 3600_000): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify({ ...payload, x: Date.now() + ttlMs })));
  return `${body}.${b64url((await hmac(secret, body)).sig)}`;
}

export async function readToken<T extends Record<string, unknown>>(secret: string, token: string): Promise<(T & { x: number }) | null> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const { key } = await hmac(secret, body);
    if (!(await crypto.subtle.verify("HMAC", key, fromB64url(sig), enc.encode(body)))) return null;
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body))) as T & { x: number };
    return typeof p.x === "number" && p.x > Date.now() ? p : null;
  } catch {
    return null;
  }
}

export interface Mail { to: string; subject: string; text: string; html: string; replyTo?: string }

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const oneLine = (s: string, max = 80) => s.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

export interface LeadInput {
  formName: string;
  to: string;
  entries: { label: string; value: string }[];
  /** Absent until AI scoring runs. */
  label?: "warm" | "cold" | "spam" | null;
  score?: number | null;
  reason?: string | null;
  /** Shown above the answers, for example when a lead is sent late. */
  note?: string;
}

/** The lead alert. Subject carries the label when there is one; the visitor's address goes in Reply-To. */
export function leadEmail(l: LeadInput): Mail {
  const nameEntry = l.entries.find((e) => /^(full )?name$/i.test(e.label))?.value ?? l.entries.find((e) => EMAIL.test(e.value))?.value ?? "a visitor";
  const tag = l.label ? `[${l.label.toUpperCase()}] ` : "";
  const subject = oneLine(`${tag}New lead from ${nameEntry}`, 120);
  const replyTo = l.entries.map((e) => e.value.trim()).find((v) => EMAIL.test(v));
  const noteTxt = l.note ? `${l.note}\n\n` : "";
  const top = noteTxt + (l.label && l.score != null ? `${l.label.toUpperCase()} · score ${l.score}${l.reason ? `\n${l.reason}` : ""}\n\n` : "");
  const text = `${top}${l.entries.map((e) => `${e.label}: ${e.value}`).join("\n")}\n\nForm: ${l.formName}\n`;
  const rows = l.entries.map((e) => `<tr><td style="padding:6px 16px 6px 0;color:#6f6a62;vertical-align:top">${esc(e.label)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(e.value)}</td></tr>`).join("");
  const noteHtml = l.note ? `<p style="margin:0 0 16px;color:#6f6a62">${esc(l.note)}</p>` : "";
  const head = noteHtml + (l.label && l.score != null ? `<p style="margin:0 0 16px"><strong style="color:#c8460a">${esc(l.label.toUpperCase())}</strong> · score ${l.score}${l.reason ? `<br>${esc(l.reason)}` : ""}</p>` : "");
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:560px">${head}<table style="border-collapse:collapse">${rows}</table><p style="margin:24px 0 0;color:#6f6a62;font-size:13px">Form: ${esc(l.formName)}</p></div>`;
  return { to: l.to, subject, text, html, replyTo };
}

export function verificationEmail(to: string, formName: string, link: string): Mail {
  const subject = `Confirm ${oneLine(to, 60)} to receive leads from ${oneLine(formName, 50)}`;
  const text = `Confirm this address to receive lead alerts from "${oneLine(formName)}" on Fillin:\n\n${link}\n\nThe link works for 7 days. If you did not create this form, ignore this email.\n`;
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:520px"><p>Confirm this address to receive lead alerts from <strong>${esc(oneLine(formName))}</strong> on Fillin.</p><p><a href="${esc(link)}" style="display:inline-block;background:#c8460a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px">Confirm address</a></p><p style="color:#6f6a62;font-size:13px">The link works for 7 days. If you did not create this form, ignore this email.</p></div>`;
  return { to, subject, text, html };
}

/** Sends through Resend. Returns false (never throws) so a mail problem can never lose a lead. */
export async function sendMail(apiKey: string | undefined, from: string | undefined, mail: Mail, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  if (!apiKey || !from) return false;
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
    });
    if (!res.ok) { console.error("mail failed", res.status, (await res.text()).slice(0, 200)); reportError("mail", new Error(`mail request failed ${res.status}`)); }
    return res.ok;
  } catch (e) {
    console.error("mail error", String(e)); reportError("mail", e);
    return false;
  }
}

export function accountVerificationEmail(to: string, link: string): Mail {
  const subject = "Confirm your email for Fillin";
  const text = `Confirm your email to finish setting up Fillin:\n\n${link}\n\nForms that send leads to this address will start emailing you straight away. If you did not sign up, ignore this email.\n`;
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:520px"><p>Confirm your email to finish setting up Fillin.</p><p><a href="${esc(link)}" style="display:inline-block;background:#c8460a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px">Confirm email</a></p><p style="color:#6f6a62;font-size:13px">Forms that send leads to this address will start emailing you straight away. If you did not sign up, ignore this email.</p></div>`;
  return { to, subject, text, html };
}

export function resetPasswordEmail(to: string, link: string): Mail {
  const subject = "Reset your Fillin password";
  const text = `Use this link to choose a new password:\n\n${link}\n\nIt works for 1 hour. If you did not ask for this, ignore this email and your password stays the same.\n`;
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:520px"><p>Use this link to choose a new password for Fillin.</p><p><a href="${esc(link)}" style="display:inline-block;background:#c8460a;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px">Choose a new password</a></p><p style="color:#6f6a62;font-size:13px">It works for 1 hour. If you did not ask for this, ignore this email and your password stays the same.</p></div>`;
  return { to, subject, text, html };
}
