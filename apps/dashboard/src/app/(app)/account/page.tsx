import type { Metadata } from "next";
import { pool, withUser } from "@/lib/db";
import { requireCtx } from "@/lib/session";
import { DeleteAccount } from "./DeleteAccount";

export const metadata: Metadata = { title: "Account" };

export default async function Page() {
  const ctx = await requireCtx();
  const [counts, hasPassword] = await Promise.all([
    withUser(ctx.userId, async (c) => (await c.query<{ forms: number; submissions: number }>(
      "select (select count(*)::int from forms) as forms, (select count(*)::int from submissions) as submissions")).rows[0]!),
    pool.query(`select 1 from account where "userId" = $1 and "providerId" = 'credential' and password is not null limit 1`, [ctx.userId]).then((r) => (r.rowCount ?? 0) > 0),
  ]);
  const n = (v: number, one: string) => `${v.toLocaleString("en-US")} ${one}${v === 1 ? "" : "s"}`;
  return (
    <div className="max-w-[640px] space-y-10">
      <div>
        <h1 className="text-[28px] leading-[1.15] tracking-[-0.02em]">Account</h1>
        <dl className="mt-4 grid grid-cols-[110px_1fr] gap-y-2 text-[15px]">
          <dt className="text-ink-3">Name</dt><dd>{ctx.name}</dd>
          <dt className="text-ink-3">Email</dt><dd className="break-all">{ctx.email}</dd>
          <dt className="text-ink-3">Plan</dt><dd className="capitalize">{ctx.plan}</dd>
        </dl>
      </div>
      <section className="space-y-4 rounded-2xl sticker bg-white p-6">
        <h2 className="text-[18px]">Delete your account</h2>
        <p className="text-[15px] leading-6 text-ink-2">This permanently deletes your account and everything in it: <strong className="text-ink">{n(counts.forms, "form")}</strong>, <strong className="text-ink">{n(counts.submissions, "submission")}</strong>, your API tokens and your sign-in. It can’t be undone, and we can’t bring it back.</p>
        <ul className="list-disc space-y-1.5 pl-5 text-[15px] text-ink-2">
          <li>Forms on your website stop working straight away, and visitors will see an error.</li>
          <li>Download the submissions you want to keep first. Each form has a CSV export.</li>
          <li>Copies in our encrypted backups expire on a rolling basis.</li>
        </ul>
        <DeleteAccount email={ctx.email} hasPassword={hasPassword} />
      </section>
    </div>
  );
}
