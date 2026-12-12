/**
 * Editorial pipeline diagram (diagram-design: flowchart, one accent, mono only for technical text).
 * The accent marks the one promise that matters, "saved first". Drawn by scroll in motion.ts.
 */
const W = 1000, H = 300;
type N = { x: number; y: number; w: number; h: number; t: string; s: string; accent?: boolean; step: number };

const horiz: N[] = [
  { x: 10, y: 110, w: 170, h: 80, t: "Your form", s: "POST /submit", step: 0 },
  { x: 270, y: 110, w: 190, h: 80, t: "Saved", s: "before anything else", accent: true, step: 1 },
  { x: 550, y: 110, w: 170, h: 80, t: "Scored", s: "criteria you wrote", step: 2 },
  { x: 810, y: 20, w: 180, h: 60, t: "Warm", s: "emailed first", step: 3 },
  { x: 810, y: 120, w: 180, h: 60, t: "Cold", s: "emailed", step: 3 },
  { x: 810, y: 220, w: 180, h: 60, t: "Spam", s: "review folder", step: 3 },
];
const hpaths = [
  { d: "M180 150H264", step: 1 }, { d: "M460 150H544", step: 2 },
  { d: "M720 150C765 150 765 50 804 50", step: 3 }, { d: "M720 150H804", step: 3 }, { d: "M720 150C765 150 765 250 804 250", step: 3 },
];
const hchev = [{ x: 264, y: 150, step: 1 }, { x: 544, y: 150, step: 2 }, { x: 804, y: 50, step: 3 }, { x: 804, y: 150, step: 3 }, { x: 804, y: 250, step: 3 }];

const vert: N[] = [
  { x: 60, y: 10, w: 240, h: 64, t: "Your form", s: "POST /submit", step: 0 },
  { x: 60, y: 130, w: 240, h: 64, t: "Saved", s: "before anything else", accent: true, step: 1 },
  { x: 60, y: 250, w: 240, h: 64, t: "Scored", s: "criteria you wrote", step: 2 },
  { x: 10, y: 400, w: 110, h: 64, t: "Warm", s: "first", step: 3 },
  { x: 125, y: 400, w: 110, h: 64, t: "Cold", s: "emailed", step: 3 },
  { x: 240, y: 400, w: 110, h: 64, t: "Spam", s: "review", step: 3 },
];
const vpaths = [
  { d: "M180 74V124", step: 1 }, { d: "M180 194V244", step: 2 },
  { d: "M180 314C180 360 65 350 65 394", step: 3 }, { d: "M180 314V394", step: 3 }, { d: "M180 314C180 360 295 350 295 394", step: 3 },
];
const vchev = [{ x: 180, y: 124, step: 1, v: 1 }, { x: 180, y: 244, step: 2, v: 1 }, { x: 65, y: 394, step: 3, v: 1 }, { x: 180, y: 394, step: 3, v: 1 }, { x: 295, y: 394, step: 3, v: 1 }];

function Diagram({ nodes, paths, chev, vb, vertical }: { nodes: N[]; paths: { d: string; step: number }[]; chev: { x: number; y: number; step: number }[]; vb: [number, number]; vertical?: boolean }) {
  const id = vertical ? "v" : "h";
  return (
    <svg data-flow viewBox={`0 0 ${vb[0]} ${vb[1]}`} role="img" aria-labelledby={`flow-${id}-t flow-${id}-d`} className={vertical ? "mx-auto block w-full max-w-[380px] md:hidden" : "hidden w-full md:block"}>
      <title id={`flow-${id}-t`}>What happens to a submission</title>
      <desc id={`flow-${id}-d`}>A submission from your form is saved first, then scored, then sorted into warm, cold or spam. Warm and cold are emailed, spam is held in a review folder.</desc>
      {paths.map((p, i) => (
        <path key={i} d={p.d} pathLength={1} data-step={p.step} data-kind="path" fill="none" stroke="var(--color-ink-3)" strokeWidth={1.25} strokeDasharray={1} strokeDashoffset={0} />
      ))}
      {chev.map((c, i) => (
        <path key={i} data-step={c.step} d={vertical ? `M${c.x - 5} ${c.y - 7}L${c.x} ${c.y}L${c.x + 5} ${c.y - 7}` : `M${c.x - 7} ${c.y - 5}L${c.x} ${c.y}L${c.x - 7} ${c.y + 5}`} fill="none" stroke="var(--color-ink-3)" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {nodes.map((n) => (
        <g key={n.t} data-step={n.step}>
          <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={10} fill={n.accent ? "var(--color-accent-soft)" : "var(--color-card)"} stroke={n.accent ? "var(--color-accent)" : "var(--color-line)"} strokeWidth={n.accent ? 1.5 : 1} />
          <text x={n.x + 16} y={n.y + n.h / 2 - 4} fontSize={vertical ? 15 : 17} fontWeight={500} fill="var(--color-ink)">{n.t}</text>
          <text x={n.x + 16} y={n.y + n.h / 2 + 16} fontSize={vertical ? 11 : 12} fill="var(--color-ink-3)" fontFamily="var(--font-mono)">{n.s}</text>
        </g>
      ))}
    </svg>
  );
}

export function Flow() {
  return (
    <figure>
      <Diagram nodes={horiz} paths={hpaths} chev={hchev} vb={[W, H]} />
      <Diagram nodes={vert} paths={vpaths} chev={vchev} vb={[360, 480]} vertical />
    </figure>
  );
}
