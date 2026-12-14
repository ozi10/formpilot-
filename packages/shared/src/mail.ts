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
  /** Page where the owner can change the label without signing in. Left out when the lead is a late send. */
  fixUrl?: string;
}

/** The lead alert. Subject carries the label when there is one; the visitor's address goes in Reply-To. */
export function leadEmail(l: LeadInput): Mail {
  const nameEntry = l.entries.find((e) => /^(full )?name$/i.test(e.label))?.value ?? l.entries.find((e) => EMAIL.test(e.value))?.value ?? "a visitor";
  const tag = l.label ? `[${l.label.toUpperCase()}] ` : "";
  const subject = oneLine(`${tag}New lead from ${nameEntry}`, 120);
  const replyTo = l.entries.map((e) => e.value.trim()).find((v) => EMAIL.test(v));
  const noteTxt = l.note ? `${l.note}\n\n` : "";
  const top = noteTxt + (l.label && l.score != null ? `${l.label.toUpperCase()} · score ${l.score}${l.reason ? `\n${l.reason}` : ""}\n\n` : "");
  const fixTxt = l.fixUrl && l.label ? `\nNot right? Change the label: ${l.fixUrl}\n` : "";
  const text = `${top}${l.entries.map((e) => `${e.label}: ${e.value}`).join("\n")}\n\nForm: ${l.formName}\n${fixTxt}`;
  const rows = l.entries.map((e) => `<tr><td style="padding:6px 16px 6px 0;color:#6f6a62;vertical-align:top">${esc(e.label)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(e.value)}</td></tr>`).join("");
  const noteHtml = l.note ? `<p style="margin:0 0 16px;color:#6f6a62">${esc(l.note)}</p>` : "";
  const head = noteHtml + (l.label && l.score != null ? `<p style="margin:0 0 16px"><strong style="color:#c8460a">${esc(l.label.toUpperCase())}</strong> · score ${l.score}${l.reason ? `<br>${esc(l.reason)}` : ""}</p>` : "");
  const fixHtml = l.fixUrl && l.label ? `<p style="margin:12px 0 0;font-size:13px;color:#6f6a62">Not right? <a href="${esc(l.fixUrl)}" style="color:#c8460a">Change the label</a></p>` : "";
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:560px">${head}<table style="border-collapse:collapse">${rows}</table><p style="margin:24px 0 0;color:#6f6a62;font-size:13px">Form: ${esc(l.formName)}</p>${fixHtml}</div>`;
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

export interface DigestLead { name: string; label: "warm" | "cold" | "spam" | null; score: number | null; snippet: string; fixUrl?: string }
export interface DigestForm { name: string; leads: DigestLead[]; spam: number }

const DIGEST_MAX = 40;

/** One summary a day instead of an email per lead. Spam is only counted, never listed. */
export function digestEmail(d: { to: string; forms: DigestForm[]; dashboardUrl: string }): Mail {
  const all = d.forms.flatMap((f) => f.leads);
  const warm = all.filter((l) => l.label === "warm").length;
  const subject = oneLine(`Fillin daily summary: ${all.length} new ${all.length === 1 ? "lead" : "leads"}${warm ? `, ${warm} warm` : ""}`, 120);
  let budget = DIGEST_MAX;
  const order = { warm: 0, cold: 1, spam: 2 } as const;
  const parts = d.forms.map((f) => {
    const sorted = [...f.leads].sort((a, b) => (a.label ? order[a.label] : 3) - (b.label ? order[b.label] : 3));
    const shown = sorted.slice(0, Math.max(0, budget)); budget -= shown.length;
    return { f, shown, hidden: sorted.length - shown.length };
  });
  const line = (l: DigestLead) => `${l.label ? l.label.toUpperCase() : "NOT SCORED"}${l.score != null ? ` ${l.score}` : ""} · ${l.name}${l.snippet ? ` · ${l.snippet}` : ""}`;
  const text = parts.map(({ f, shown, hidden }) =>
    `${f.name}: ${f.leads.length} new ${f.leads.length === 1 ? "lead" : "leads"}${f.spam ? `, ${f.spam} filtered as spam` : ""}\n` +
    shown.map((l) => `- ${line(l)}${l.fixUrl && l.label ? `\n  Wrong label? ${l.fixUrl}` : ""}`).join("\n") +
    (hidden ? `\n- and ${hidden} more in your dashboard` : "")).join("\n\n") + `\n\nOpen your dashboard: ${d.dashboardUrl}\nChange how often you get these in each form's Settings tab.\n`;
  const colour = { warm: "#c8460a", cold: "#3b5b8c", spam: "#6f6a62" } as const;
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:560px">` + parts.map(({ f, shown, hidden }) =>
    `<h2 style="font-size:16px;margin:24px 0 4px">${esc(f.name)}</h2><p style="margin:0 0 8px;color:#6f6a62;font-size:13px">${f.leads.length} new ${f.leads.length === 1 ? "lead" : "leads"}${f.spam ? `, ${f.spam} filtered as spam` : ""}</p>` +
    `<table style="border-collapse:collapse;width:100%">` + shown.map((l) =>
      `<tr><td style="padding:8px 12px 8px 0;vertical-align:top;white-space:nowrap"><strong style="color:${l.label ? colour[l.label] : "#6f6a62"}">${l.label ? esc(l.label.toUpperCase()) : "NOT SCORED"}</strong>${l.score != null ? ` <span style="color:#6f6a62">${l.score}</span>` : ""}</td>` +
      `<td style="padding:8px 0;vertical-align:top"><strong>${esc(l.name)}</strong>${l.snippet ? `<br><span style="color:#6f6a62">${esc(l.snippet)}</span>` : ""}${l.fixUrl && l.label ? `<br><a href="${esc(l.fixUrl)}" style="color:#c8460a;font-size:12px">Wrong label?</a>` : ""}</td></tr>`).join("") + `</table>` +
    (hidden ? `<p style="color:#6f6a62;font-size:13px">and ${hidden} more in your dashboard</p>` : "")).join("") +
    `<p style="margin:24px 0 0"><a href="${esc(d.dashboardUrl)}" style="color:#c8460a">Open your dashboard</a></p><p style="margin:8px 0 0;color:#6f6a62;font-size:13px">Change how often you get these in each form’s Settings tab.</p></div>`;
  return { to: d.to, subject, text, html };
}

/** Sent once, the moment a Free workspace uses its last monthly lead email. */
export function limitEmail(d: { to: string; cap: number; dashboardUrl: string }): Mail {
  const subject = `You have used all ${d.cap} lead emails for this month`;
  const text = `Your Free plan includes ${d.cap} lead emails a month, and you have now used them.\n\nNothing is lost. New leads are still saved and scored, and you can read them in your dashboard:\n${d.dashboardUrl}\n\nEmails start again on the 1st. Pro gives you email for every lead, or one daily summary with warm leads first.\n`;
  const html = `<div style="font:15px/1.5 -apple-system,Segoe UI,sans-serif;color:#1b1a17;max-width:520px"><p>Your Free plan includes ${d.cap} lead emails a month, and you have now used them.</p><p><strong>Nothing is lost.</strong> New leads are still saved and scored, and you can read them in your dashboard.</p><p><a href="${esc(d.dashboardUrl)}" style="color:#c8460a">Open your dashboard</a></p><p style="color:#6f6a62;font-size:13px">Emails start again on the 1st. Pro gives you email for every lead, or one daily summary with warm leads first.</p></div>`;
  return { to: d.to, subject, text, html };
}
