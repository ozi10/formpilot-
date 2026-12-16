import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { PLANS, type PlanId } from "@formpilot/shared";
import { auth } from "@/lib/auth";
import { pool, withUser } from "@/lib/db";
import { monthUsage } from "@/lib/forms";
import { getSession, requireCtx } from "@/lib/session";
import { BtnLink } from "@/components/ui";
import { DeleteAccount } from "./DeleteAccount";
import { NameForm, PasswordForm } from "./Forms";
import { Plans } from "./Plans";
import { billingEnabled } from "@/lib/billing";
import { Sessions } from "./Sessions";

export const metadata: Metadata = { title: "Account" };

const TABS = [["profile", "Profile and security"], ["plan", "Plan and billing"], ["data", "Your data"]] as const;
type Tab = (typeof TABS)[number][0];
const n = (v: number) => v.toLocaleString("en-US");
const Card = ({ title, children, hint }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="space-y-4">
    <div><h2 className="text-[18px]">{title}</h2>{hint && <p className="mt-1 text-[14px] text-ink-2">{hint}</p>}</div>
    {children}
  </section>
);

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const tab: Tab = sp.tab === "plan" || sp.tab === "data" ? sp.tab : "profile";
  const ctx = await requireCtx();

  return (
    <div className="max-w-[900px]">
      <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">Account</h1>
      <p className="mt-2 break-all text-[15px] text-ink-2">{ctx.email}</p>
      <nav aria-label="Account sections" className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-b-2 border-ink/15 text-[14px]">
        {TABS.map(([k, t]) => (
          <Link key={k} href={k === "profile" ? "/account" : `/account?tab=${k}`} aria-current={tab === k ? "page" : undefined}
            className={`-mb-0.5 border-b-[3px] pb-3 font-semibold transition-colors duration-150 ${tab === k ? "border-warm text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{t}</Link>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "profile" && <Profile />}
        {tab === "plan" && <PlanTab />}
        {tab === "data" && <DataTab />}
      </div>
    </div>
  );
}

async function Profile() {
  const ctx = await requireCtx();
  const hs = await headers();
  const [sessions, accounts, current] = await Promise.all([auth.api.listSessions({ headers: hs }), auth.api.listUserAccounts({ headers: hs }), getSession()]);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const google = accounts.some((a) => a.providerId === "google");
  return (
    <div className="max-w-[640px] space-y-12">
      <Card title="Profile"><NameForm name={ctx.name} />
        <p className="text-[13px] text-ink-3">Your sign-in email is <strong className="text-ink">{ctx.email}</strong>. To change it, write to us through the Contact form on our website.</p>
      </Card>
      <Card title="Password" hint={hasPassword ? "Change the password you use to sign in with email." : "You sign in with Google. Add a password if you also want to sign in with your email."}>
        <PasswordForm hasPassword={hasPassword} />
      </Card>
      <Card title="Ways to sign in">
        <ul className="divide-y-2 divide-ink/10 rounded-2xl sticker bg-white">
          <li className="flex items-center justify-between px-5 py-3.5"><span className="font-semibold">Email and password</span><span className="text-[13px] text-ink-3">{hasPassword ? "On" : "Not set up"}</span></li>
          <li className="flex items-center justify-between px-5 py-3.5"><span className="font-semibold">Google</span><span className="text-[13px] text-ink-3">{google ? "Connected" : "Not connected"}</span></li>
        </ul>
      </Card>
      <Card title="Where you’re signed in" hint="Sign out any device you don’t recognise.">
        <Sessions rows={sessions.map((s) => ({ id: s.id, userAgent: s.userAgent ?? null, ipAddress: s.ipAddress ?? null, createdAt: s.createdAt }))} currentId={current?.session.id ?? ""} />
      </Card>
    </div>
  );
}

async function PlanTab() {
  const ctx = await requireCtx();
  const billing = billingEnabled();
  const [usage, forms, req, paid] = await Promise.all([
    monthUsage(ctx.userId, ctx.workspaceId),
    withUser(ctx.userId, async (c) => (await c.query<{ n: number }>("select count(*)::int as n from forms")).rows[0]!.n),
    pool.query<{ plan: PlanId | null }>("select plan from waitlist where email = lower($1)", [ctx.email]).then((r) => r.rows[0]?.plan ?? null),
    !billing ? Promise.resolve({ until: null as Date | null, payments: [] as { plan: string; amount_paise: number; paid_at: Date }[] }) : pool.query<{ until: Date | null; payments: { plan: string; amount_paise: number; paid_at: Date }[] }>(
      "select w.plan_until as until, coalesce((select json_agg(json_build_object('plan', p.plan, 'amount_paise', p.amount_paise, 'paid_at', p.paid_at) order by p.paid_at desc) from payments p where p.workspace_id = w.id and p.status = 'paid'), '[]'::json) as payments from workspaces w where w.id = $1", [ctx.workspaceId]).then((r) => r.rows[0] ?? { until: null, payments: [] }),
  ]);
  const limit = PLANS[ctx.plan].limits.aiScores ?? 0;
  const pct = limit ? Math.min(100, Math.round((usage.ai_scores / limit) * 100)) : 0;
  const resets = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, 1)).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
  const requested = req === "pro" || req === "business" ? req : null;
  return (
    <div className="space-y-12">
      <Card title="This month">
        <div className="max-w-[640px] rounded-2xl sticker bg-white p-5">
          <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">AI-scored leads</p><p className="tabular-nums text-[14px]"><strong>{n(usage.ai_scores)}</strong> of {n(limit)}</p></div>
          <div className="mt-3 h-4 overflow-hidden rounded-full border-2 border-ink bg-paper" role="progressbar" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={usage.ai_scores} aria-label="AI-scored leads used this month">
            <div className={`h-full ${pct >= 100 ? "bg-spam" : pct >= 80 ? "bg-warm" : "bg-mint"}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-[13px] text-ink-3">Resets on {resets}. Leads past the limit are still saved and emailed to you, just not scored. {n(usage.submissions)} submissions came in this month across {n(forms)} {forms === 1 ? "form" : "forms"}.</p>
        </div>
      </Card>
      <Card title="Plans" hint={billing ? "Pay for 30 days at a time by UPI, card or net banking. Paying again before it ends adds 30 days." : ctx.plan === "business" ? "You’re on our top plan." : "Billing isn’t open yet. Ask for a plan and we’ll email you the moment it is. You won’t be charged now."}>
        <Plans current={ctx.plan} requested={requested} billing={billing} until={paid.until ? new Date(paid.until).toISOString() : null} name={ctx.name} email={ctx.email} />
      </Card>
      <Card title="Payments">
        {paid.payments.length === 0 ? <p className="rounded-2xl sticker bg-white px-5 py-4 text-[14px] text-ink-2">No payments yet. You haven’t been charged for anything.</p> : (
          <ul className="max-w-[640px] divide-y-2 divide-ink rounded-2xl sticker bg-white text-[14px]">
            {paid.payments.map((p, i) => <li key={i} className="flex items-center justify-between gap-3 px-5 py-3"><span>{p.plan === "pro" ? "Pro" : "Business"}, 30 days</span><span className="tabular-nums text-ink-2">₹{n(p.amount_paise / 100)} · {new Date(p.paid_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></li>)}
          </ul>
        )}
      </Card>
    </div>
  );
}

async function DataTab() {
  const ctx = await requireCtx();
  const hasPassword = (await pool.query(`select 1 from account where "userId" = $1 and "providerId" = 'credential' and password is not null limit 1`, [ctx.userId])).rowCount! > 0;
  const counts = await withUser(ctx.userId, async (c) => (await c.query<{ forms: number; submissions: number }>(
    "select (select count(*)::int from forms) as forms, (select count(*)::int from submissions) as submissions")).rows[0]!);
  const c = (v: number, one: string) => `${n(v)} ${one}${v === 1 ? "" : "s"}`;
  return (
    <div className="max-w-[640px] space-y-12">
      <Card title="Download your data" hint="One JSON file with your account details, forms, settings, every submission with its label and score, and the names of your API tokens (never the tokens themselves).">
        <BtnLink href="/account/export" variant="ghost">Download my data</BtnLink>
      </Card>
      <section className="space-y-4 rounded-2xl sticker bg-white p-6">
        <h2 className="text-[18px]">Delete your account</h2>
        <p className="text-[15px] leading-6 text-ink-2">This permanently deletes your account and everything in it: <strong className="text-ink">{c(counts.forms, "form")}</strong>, <strong className="text-ink">{c(counts.submissions, "submission")}</strong>, your API tokens and your sign-in. It can’t be undone, and we can’t bring it back.</p>
        <ul className="list-disc space-y-1.5 pl-5 text-[15px] text-ink-2">
          <li>Forms on your website stop working straight away, and visitors will see an error.</li>
          <li>Download your data first, using the button above.</li>
          <li>Copies in our encrypted backups expire on a rolling basis.</li>
        </ul>
        <DeleteAccount email={ctx.email} hasPassword={hasPassword} />
      </section>
    </div>
  );
}
