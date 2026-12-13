import { Code2, GitBranch, Link2, Sparkles, SquareMousePointer, Tag } from "lucide-react";
import { LabelTag, ScoreRuler } from "./ScoreRuler";
import { ChevronDown, ChevronsRight, GripVertical, Plus } from "lucide-react";
import { Bin, Mark, Stamp } from "./Sketch";
import { Qr } from "./Qr";
import { SIGNUP_URL } from "./app-url";

const blocks: [string, string][] = [
  ["Short answer", "b"], ["Long answer", "g"], ["Email", "a"], ["Phone number", "p"], ["Dropdown", "v"], ["Multiple choice", "t"],
  ["Checkboxes", "b"], ["Date", "a"], ["Tick box", "g"], ["Hidden fields", "p"], ["Number", "t"], ["Website", "v"],
];

export function Features() {
  return (
    <section id="features" className="relative overflow-x-clip border-t border-line">
      <div className="mx-auto max-w-[1100px] px-6 py-24">
        <div data-group className="max-w-[44rem]">
          <h2 className="text-[38px] leading-[1.05] md:text-[56px]">A form builder that reads every answer</h2>
          <p className="mt-6 text-[19px] leading-[29px] text-ink-2">Type questions like you would in a doc. Fillin does the rest: saves each answer, reads it and tells you who to call first.</p>
        </div>

        {/* The headline promise */}
        <div data-group className="relative mt-12 overflow-hidden rounded-3xl bg-ink p-8 text-white md:p-12">
          <div className="max-w-[36rem]">
            <h3 className="display text-[30px] leading-[1.1] md:text-[44px]">Unlimited forms and submissions, free</h3>
            <p className="mt-4 text-[16px] leading-[26px] text-white/70">No “you’ve reached 100 responses” emails, ever. Free forms carry a small Fillin link. Paid plans remove it and add more AI scoring.</p>
          </div>
          <div style={{ ["--hole" as string]: "#1b1a17" }} className="postage absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-[6deg] md:block" aria-hidden="true">
            <div className="grid h-[150px] w-[124px] place-items-center border border-accent/30 bg-accent-soft text-center text-accent">
              <div><p className="display text-[48px] leading-none">$0</p><p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em]">forever</p></div>
            </div>
          </div>
        </div>

        <h3 data-group className="display mt-24 text-[34px] leading-[1.1] md:text-[44px]">Everything a real form needs</h3>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Card wide icon={<SquareMousePointer size={20} strokeWidth={1.75} />} title="Type a question, press Enter" body="Short answers, dropdowns, checkboxes, dates and more. Type / to add a block, drag to reorder, and see it live as you go.">
            <EditorWindow />
            <div className="mt-6 flex flex-wrap gap-2">
              {blocks.map(([t], i) => <span key={t} className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-paper px-2.5 py-1 text-[13px] text-ink-2"><span className="font-mono text-[11px] text-accent tnum">{String(i + 1).padStart(2, "0")}</span>{t}</span>)}
            </div>
          </Card>

          <Card icon={<GitBranch size={20} strokeWidth={1.75} />} title="Show only if…" body="Ask the right follow-up. Show a question only when an earlier answer matches, and hidden questions never block sending.">
            <div className="mt-6 rounded-xl border border-line bg-card p-4 text-[13px]">
              <p className="font-semibold">Policy type</p>
              <div className="mt-2 flex gap-2">{["Health", "Life", "Motor"].map((o) => <span key={o} className={`rounded-lg border px-3 py-1.5 ${o === "Motor" ? "border-accent bg-accent-soft font-medium text-accent-deep" : "border-line text-ink-2"}`}>{o}</span>)}</div>
              <div className="mt-4 border-l-2 border-accent/40 pl-3">
                <p className="text-ink-3">When <span className="rounded bg-raised px-1.5 py-0.5 text-ink">Policy type</span> is <span className="rounded bg-raised px-1.5 py-0.5 text-ink">Motor</span></p>
                <p className="mt-2 text-ink-3">Show <span className="rounded bg-raised px-1.5 py-0.5 text-ink">Vehicle number</span></p>
              </div>
            </div>
          </Card>

          <Card icon={<Sparkles size={20} strokeWidth={1.75} />} title="AI lead scoring" body="Write what a good lead looks like, once. Every answer gets a 0–100 score, a warm, cold or spam label and a one-line reason." badge="Only on Fillin">
            <div className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
              {([["warm", 91, "States budget, deadline, asks for a quote"], ["cold", 38, "Curious, no project yet"], ["spam", 3, "Link-selling, held for review"]] as const).map(([l, s, r]) => (
                <div key={l} className="grid grid-cols-[64px_1fr_28px] items-center gap-3">
                  <LabelTag label={l} />
                  <div><ScoreRuler score={s} label={l} wide motion="scroll" /><p className="mt-1 truncate text-[12px] text-ink-3">{r}</p></div>
                  <span className="text-right font-mono text-[12px] tnum">{s}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card icon={<Tag size={20} strokeWidth={1.75} />} title="Know where leads come from" body="Hidden fields pick up values from the link, like the ad or post that sent the visitor. No question shown to them.">
            <div className="mt-6 rounded-xl border border-line bg-card p-4 font-mono text-[12px]">
              <p className="truncate text-ink-3">fillin.so/f/quote?<span className="mark" data-mark>utm_source=instagram</span></p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 font-sans text-[13px]"><span>Asha · <span className="text-ink-2">Motor policy</span></span><span className="rounded-md bg-[#fbe9f3] px-2 py-0.5 text-[12px] text-[#9c2a68]">instagram</span></div>
            </div>
          </Card>

          <Card icon={<Link2 size={20} strokeWidth={1.75} />} title="Share it anywhere" body="A link for your Instagram bio or a text message, a QR code for a flyer or shop window, one script tag for your website, or plain HTML you style yourself.">
            <div className="mt-6 grid grid-cols-[1fr_auto] gap-2 text-[13px]">
              <div className="grid grid-cols-3 gap-2 text-center">
                {([["Link", <Link2 key="l" size={18} strokeWidth={1.5} />], ["Embed", <Code2 key="c" size={18} strokeWidth={1.5} />], ["HTML", <span key="h" className="font-mono text-[13px]">&lt;/&gt;</span>]] as const).map(([t, i]) => (
                  <div key={t} className="rounded-xl border border-line bg-card px-2 py-4"><div className="mx-auto grid size-8 place-items-center rounded-lg bg-accent-soft text-accent">{i}</div><p className="mt-2 font-medium">{t}</p></div>
                ))}
              </div>
              <div className="rounded-xl border border-line bg-card p-3 text-center"><Qr value={SIGNUP_URL} className="mx-auto size-[72px]" /><p className="mt-2 font-medium">QR code</p></div>
            </div>
          </Card>

          <Card wide icon={<Bin seed={2} className="w-5" />} title="Spam is held, never deleted" body="Bots trip a hidden trap, duplicates within ten minutes are dropped, and anything that looks like spam waits in a review folder.">
            <div className="relative mt-6 flex items-end justify-between rounded-xl border border-line bg-card p-4">
              <div className="text-[13px]"><p className="font-medium">Review folder</p><p className="mt-1 text-ink-3">3 held this week · 0 lost</p></div>
              <Stamp tone="spam" sub="held for review" rotate={-7} size={16}>Spam</Stamp>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

function Card({ icon, title, body, children, wide, badge }: { icon: React.ReactNode; title: string; body: string; children: React.ReactNode; wide?: boolean; badge?: string }) {
  return (
    <div data-group className={`rounded-2xl border border-ink/10 bg-white p-7 ${wide ? "md:col-span-2" : ""}`}>
      <div className="flex items-center justify-between gap-3"><span className="text-accent">{icon}</span>{badge && <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-accent-deep">{badge}</span>}</div>
      <h4 className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{title}</h4>
      <p className="mt-2 max-w-[40rem] text-[15px] leading-6 text-ink-2">{body}</p>
      {children}
    </div>
  );
}

const menu = ["Short answer", "Dropdown", "Multiple choice", "Date", "Hidden fields"];
function EditorWindow() {
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-ink/10 bg-white" aria-hidden="true">
      <div className="flex h-10 items-center justify-between border-b border-line px-4 text-[12px] text-ink-2">
        <span className="flex items-center gap-1.5"><ChevronsRight size={14} strokeWidth={1.5} className="text-ink-3" />Forms<span className="text-ink-3">/</span><span className="text-ink">Get a free quote</span></span>
        <span className="rounded-md bg-accent px-2.5 py-1 font-medium text-white">Publish</span>
      </div>
      <div className="grid gap-8 px-6 py-8 sm:px-12 md:grid-cols-[1fr_240px]">
        <div>
          <p className="display text-[28px] leading-[1.1]">Get a free quote</p>
          <p className="mt-1.5 text-[14px] text-ink-2">Tell us about your project. We reply the same day.</p>
          <div className="mt-6 space-y-5">
            {["What’s your name?", "Work email"].map((l) => <div key={l}><p className="text-[14px] font-semibold">{l}<span className="text-accent"> *</span></p><div className="mt-1.5 h-9 max-w-[320px] rounded-lg border border-ink/15" /></div>)}
            <div><p className="text-[14px] font-semibold">Budget</p><div className="mt-1.5 flex h-9 max-w-[320px] items-center justify-between rounded-lg border border-ink/15 px-3 text-[13px] text-ink-2">$5,000 – $25,000<ChevronDown size={15} strokeWidth={1.5} /></div></div>
            <div className="-ml-12 flex items-center gap-1 text-[14px] text-ink-3"><span className="flex w-12 justify-end gap-0.5 pr-1.5 text-ink-3/70"><Plus size={15} strokeWidth={1.5} /><GripVertical size={15} strokeWidth={1.5} /></span><span className="text-ink">/</span>multi<span className="doc-caret" /></div>
          </div>
        </div>
        <ul className="self-end rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_32px_rgb(27_26_23/0.12)]">
          {menu.map((t) => <li key={t} className={`rounded-lg px-3 py-1.5 text-[13px] ${t === "Multiple choice" ? "bg-accent-soft font-medium text-accent-deep" : "text-ink-2"}`}>{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
