import { Flow } from "./Flow";

const Tok = ({ c, children }: { c: string; children: React.ReactNode }) => <span style={{ color: c }}>{children}</span>;

export function Setup() {
  return (
    <section id="how" className="border-t border-line">
      <div data-group className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div>
          <h2 className="text-[32px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">Paste a form. That’s the setup.</h2>
          <p className="mt-5 max-w-[30rem] text-[17px] leading-[27px] text-ink-2">
            No server code. Your destination email stays on our side and never appears in your HTML. The access key is public by design.
          </p>
          <ol className="mt-10 space-y-5 text-[15px]">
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
<Tok c="#8a857c">{`<form action="https://api.formpilot.com/submit" method="POST">`}</Tok>{"\n"}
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
      <div className="mx-auto max-w-[1200px] px-6 pb-24">
        <div data-group>
          <h2 className="max-w-[24ch] text-[32px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">Saved first, then sorted</h2>
          <p className="mt-4 max-w-[36rem] text-[17px] leading-[27px] text-ink-2">Scoring can pause or fail. The lead is already stored and your email still goes out.</p>
          <div className="mt-10"><Flow /></div>
        </div>
      </div>
    </section>
  );
}

function Triage() {
  return (
    <div data-group className="mx-auto grid max-w-[1200px] gap-12 px-6 pb-24 lg:grid-cols-[7fr_5fr] lg:gap-14">
      <div className="order-2 lg:order-1">
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_8px_24px_rgb(27_26_23/0.06)]">
          <dl className="grid grid-cols-[72px_1fr] gap-x-4 gap-y-2 border-b border-line px-6 py-5 text-[14px]">
            <dt className="text-ink-3">From</dt><dd>FormPilot &lt;leads@formpilot.com&gt;</dd>
            <dt className="text-ink-3">Reply-To</dt><dd>priya@ramanstudio.in</dd>
            <dt className="text-ink-3">Subject</dt><dd className="font-medium"><span className="text-warm">[WARM]</span> New lead from Priya</dd>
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
        <h2 className="text-[32px] leading-[1.1] tracking-[-0.02em] md:text-[40px]">The email says whether to open it</h2>
        <p className="mt-5 max-w-[30rem] text-[17px] leading-[27px] text-ink-2">
          Your visitor’s address goes in Reply-To, so answering is one click. The score and a one-line reason sit at the top.
        </p>
        <dl className="mt-8 divide-y divide-line border-y border-line text-[15px]">
          {([["warm", "Reply today"], ["cold", "Reply when you can"], ["spam", "Held in a review folder, never deleted"]] as const).map(([l, d]) => (
            <div key={l} className="flex items-center justify-between gap-4 py-3.5"><dt><LabelTag label={l} /></dt><dd className="text-right text-ink-2">{d}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}

import { ScoreRuler, LabelTag } from "./ScoreRuler";
const ScoreRulerWide = () => <ScoreRuler score={91} label="warm" wide motion="scroll" />;
