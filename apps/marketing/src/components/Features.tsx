import { SIGNUP_URL } from "./app-url";
import { Panel, Pill, type Label, type Tone } from "./ui";

function InboxPanel() {
  const rows: { n: string; m: string; l: Label; s: number; t: string }[] = [
    { n: "Priya Raman", m: "40 seats, starting next month", l: "warm", s: 92, t: "2m" },
    { n: "Diego Alvarez", m: "Can we get a demo on Thursday?", l: "warm", s: 84, t: "18m" },
    { n: "Tom Becker", m: "Just looking around for now", l: "cold", s: 31, t: "1h" },
    { n: "Mina Sato", m: "Do you have a student discount?", l: "cold", s: 44, t: "3h" },
    { n: "SEO Rocket", m: "Rank #1 on Google in 7 days", l: "spam", s: 2, t: "5h" },
  ];
  const chip: Record<Label, string> = { warm: "bg-warm text-white", cold: "bg-cold text-white", spam: "bg-white/15 text-white/60" };
  return (
    <Panel>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-[13px]">
        <span className="font-mono text-white/60">Quote request · inbox</span>
        <span className="font-mono text-white/60 tnum">2 warm today</span>
      </div>
      <ul className="divide-y divide-white/8">
        {rows.map((r) => (
          <li key={r.n} className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2"><span className="font-semibold">{r.n}</span><span className="font-mono text-[12px] text-white/40">{r.t}</span></div>
              <p className="truncate text-[14px] text-white/60">{r.m}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[13px] text-white/50 tnum">{r.s}</span>
              <span className={`rounded-md px-2 py-0.5 font-mono text-[12px] font-semibold uppercase ${chip[r.l]}`}>{r.l}</span>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const WALLS = [
  "linear-gradient(135deg,#ffecd2,#fcb69f,#ff9a9e)",
  "radial-gradient(at 20% 20%,#67e8f9,transparent 60%),radial-gradient(at 80% 80%,#f0abfc,transparent 60%),#e0f7fa",
  "linear-gradient(160deg,#0f172a,#334155)",
  "linear-gradient(120deg,#312e81,#db2777,#f59e0b)",
];

function BuilderPanel() {
  return (
    <Panel className="grid sm:grid-cols-[200px_1fr]">
      <div className="space-y-2 border-b border-white/10 p-4 text-[13px] sm:border-b-0 sm:border-r">
        <p className="font-mono text-white/50">Fields</p>
        {["Name", "Email", "Budget", "What do you need?"].map((f) => <div key={f} className="rounded-lg bg-panel-2 px-3 py-2">{f}</div>)}
        <p className="pt-2 font-mono text-white/50">Background</p>
        <div className="grid grid-cols-4 gap-1.5">
          {WALLS.map((g, i) => <span key={i} className={`h-8 rounded-md ${i === 1 ? "ring-2 ring-white" : ""}`} style={{ background: g }} />)}
        </div>
      </div>
      <div className="p-6" style={{ background: "radial-gradient(at 18% 22%, #67e8f9 0px, transparent 55%), radial-gradient(at 82% 30%, #a5b4fc 0px, transparent 55%), radial-gradient(at 70% 88%, #f0abfc 0px, transparent 58%), #e0f7fa" }}>
        <div className="mx-auto max-w-[300px] rounded-2xl border border-white/60 bg-white/65 p-5 text-ink backdrop-blur-md">
          <p className="font-semibold">Get a quote</p>
          {["Name", "Email"].map((l) => <div key={l} className="mt-3"><p className="text-[12px] font-medium">{l}</p><div className="mt-1 h-9 rounded-lg border border-ink/15 bg-white" /></div>)}
          <div className="mt-4 inline-block rounded-lg bg-ink px-4 py-2 text-[13px] font-semibold text-white">Send</div>
        </div>
      </div>
    </Panel>
  );
}

function AgentPanel() {
  return (
    <Panel className="font-mono text-[13px] leading-6">
      <div className="flex gap-1.5 border-b border-white/10 px-4 py-3"><span className="size-3 rounded-full bg-pink" /><span className="size-3 rounded-full bg-sun" /><span className="size-3 rounded-full bg-mint" /></div>
      <div className="space-y-1.5 p-5">
        <p><span className="text-white/40">&gt;</span> Make a quote form for my bakery. Email me the good ones.</p>
        <p className="text-white/50">● fillin · <span className="text-sun">create_form</span> (MCP)</p>
        <p className="pl-4 text-white/70">“Cake quote” · 5 questions · weddings and events score warm</p>
        <p className="text-white/50">● fillin · <span className="text-sun">get_form</span> (MCP)</p>
        <p className="pl-4"><span className="text-[#7ea6ff]">app.fillinn.in/f/…</span> <span className="text-white/40">· QR ready</span></p>
        <p className="pt-2 text-mint">✓ Live. Paste the link in your Instagram bio.</p>
      </div>
    </Panel>
  );
}

function Row({ panel, kicker, kickerTone, title, body, cta, href, flip }: { panel: React.ReactNode; kicker: string; kickerTone: Tone; title: string; body: string; cta: string; href: string; flip?: boolean }) {
  const kick: Record<Tone, string> = { warm: "bg-warm text-white", sun: "bg-sun", ink: "bg-ink text-white", pink: "bg-pink text-white", cold: "bg-cold text-white", mint: "bg-mint", white: "bg-white" };
  return (
    <div className={`grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16 [&>*]:min-w-0 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div>{panel}</div>
      <div>
        <span className={`sticker-sm inline-block -rotate-2 rounded-lg px-3 py-1 text-[13px] font-bold uppercase tracking-[0.06em] ${kick[kickerTone]}`}>{kicker}</span>
        <h3 className="mt-5 text-[34px] font-bold leading-[1.08] tracking-[-0.02em]">{title}</h3>
        <p className="mt-4 text-[18px] text-ink-2">{body}</p>
        <div className="mt-7"><Pill href={href} tone="ink" arrow>{cta}</Pill></div>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section id="product" className="mx-auto max-w-[1180px] space-y-28 px-6 py-28">
      <Row panel={<InboxPanel />} kicker="AI lead triage" kickerTone="warm" title="Your inbox, sorted before you open it." body="Every answer is saved and read by AI, then stamped warm, cold or spam with a one-line reason. You see who’s ready to buy at a glance. Spam goes to a review folder, never deleted." cta="Start sorting" href={SIGNUP_URL} />
      <Row flip panel={<BuilderPanel />} kicker="Form builder" kickerTone="pink" title="Looks like you, not like a form tool." body="Twenty field types, conditional logic and hidden fields. Then pick a wallpaper: gradients, mesh, aurora, moving flows, a glass card. It looks like a designer spent a week. You spent a minute." cta="Design a form" href={SIGNUP_URL} />
      <Row panel={<AgentPanel />} kicker="Works with AI agents" kickerTone="cold" title="Or don’t touch it. Ask your agent." body="Fillin speaks MCP. Claude, ChatGPT or Cursor can build the form, publish it and hand you the link. Copy one prompt and get on with your day." cta="See how" href="#connect" />
    </section>
  );
}
