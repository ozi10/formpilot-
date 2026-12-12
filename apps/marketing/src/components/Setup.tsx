import { API_URL } from "./api-url";
import { Flow } from "./Flow";
import { Stamp } from "./Sketch";

const Tok = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;

export function Setup() {
  return (
    <section id="how" className="border-t border-line">
      <div data-group className="mx-auto max-w-[1100px] px-6 pt-24 text-center">
        <h2 className="text-[38px] leading-[1.05] md:text-[56px]">Paste a form. That’s the setup</h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-[17px] leading-[27px] text-ink-2">
          No server code. Your destination email stays on our side and never appears in your HTML. The access key is public by design.
        </p>
      </div>
      <div data-group className="mx-auto grid max-w-[1100px] gap-10 px-6 py-14 pb-24 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div className="flex items-center">
          <ol className="space-y-6 text-[15px]">
            {[
              ["Create a form", "Verify your email once and get an access key."],
              ["Point your form at us", "A plain HTML form or a fetch call, form-encoded or JSON."],
              ["Read your inbox top down", "The best leads arrive first, with the reason beside the score."],
            ].map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3">
                <span className="font-mono text-[13px] leading-6 text-ink-3 tnum">{i + 1}</span>
                <div><div className="font-medium">{t}</div><div className="text-ink-2">{d}</div></div>
              </li>
            ))}
          </ol>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex h-11 items-center border-b border-line px-5 font-mono text-[12px] text-ink-3">contact.html</div>
          <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[22px] text-ink-2"><code>
<Tok c="#8a857c">{`<form action="${API_URL}/submit" method="POST">`}</Tok>{"\n"}
{"  "}<Tok c="#8a857c">{`<input type="hidden" name="access_key" value=`}</Tok><Tok c="#c2410c">{`"YOUR_ACCESS_KEY"`}</Tok><Tok c="#8a857c">{`>`}</Tok>{"\n"}
{"  "}<Tok c="#8a857c">{`<input type="text" name="name" required>`}</Tok>{"\n"}
{"  "}<Tok c="#8a857c">{`<input type="email" name="email" required>`}</Tok>{"\n"}
{"  "}<Tok c="#8a857c">{`<textarea name="message"></textarea>`}</Tok>{"\n"}
{"  "}<Tok c="#8a857c">{`<button type="submit">Send</button>`}</Tok>{"\n"}
<Tok c="#8a857c">{`</form>`}</Tok>
          </code></pre>
        </div>
      </div>

      <Triage />
      <div className="mx-auto max-w-[1100px] px-6 pb-24">
        <div data-group className="text-center">
          <h2 className="text-[38px] leading-[1.05] md:text-[56px]">Saved first, then sorted</h2>
          <p className="mx-auto mt-4 max-w-[36rem] text-[17px] leading-[27px] text-ink-2">Scoring can pause or fail. The lead is already stored and your email still goes out.</p>
          <div className="mt-10"><Flow /></div>
        </div>
      </div>
    </section>
  );
}

function Triage() {
  return (
    <div className="mx-auto max-w-[1100px] px-6 pb-24"><div data-group className="grid gap-12 rounded-3xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-[7fr_5fr] lg:gap-14 lg:p-14">
      <div className="order-2 lg:order-1">
        <div className="relative overflow-hidden rounded-2xl bg-card text-ink shadow-[0_20px_50px_-12px_rgb(0_0_0/0.5)]">
          <div className="absolute right-5 top-5"><Stamp tone="warm" sub="score 91" rotate={-10} size={18}>Warm</Stamp></div>
          <dl className="grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 border-b border-line px-6 py-5 text-[14px]">
            <dt className="text-ink-3">From</dt><dd>Fillin &lt;leads@fillin.so&gt;</dd>
            <dt className="text-ink-3">Reply-To</dt><dd>jordan@ellisdesign.co</dd>
            <dt className="text-ink-3">Subject</dt><dd className="font-medium"><span className="text-warm">[WARM]</span> New lead from Jordan</dd>
          </dl>
          <div className="px-6 py-6">
            <div className="flex items-baseline justify-between"><span className="text-[13px] text-ink-3">Score</span><span data-count="91" className="font-mono text-[28px] leading-none tnum">91</span></div>
            <div className="mt-3"><ScoreRulerWide /></div>
            <p className="mt-5 text-[15px]">States a project size, a deadline and asks for a quote.</p>
            <hr className="my-5 border-line" />
            <p className="text-[14px] text-ink-2">Need a quote for a 12-page site, launch in March. We have the copy ready and a budget set aside.</p>
          </div>
        </div>
      </div>
      <div className="order-1 flex flex-col justify-center lg:order-2">
        <h2 className="text-[34px] leading-[1.08] md:text-[44px]">The email says whether to open it</h2>
        <p className="mt-5 max-w-[30rem] text-[17px] leading-[27px] text-white/70">
          Your visitor’s address goes in Reply-To, so answering is one click. The score and a one-line reason sit at the top.
        </p>
        <dl className="mt-8 divide-y divide-white/10 border-y border-white/10 text-[15px] [&_span]:!text-white/85">
          {([["warm", "Reply today"], ["cold", "Reply when you can"], ["spam", "Held in a review folder, never deleted"]] as const).map(([l, d]) => (
            <div key={l} className="flex items-center justify-between gap-4 py-3.5"><dt><LabelTag label={l} /></dt><dd className="text-right text-white/65">{d}</dd></div>
          ))}
        </dl>
      </div>
    </div></div>
  );
}

import { ScoreRuler, LabelTag } from "./ScoreRuler";
const ScoreRulerWide = () => <ScoreRuler score={91} label="warm" wide motion="scroll" />;
