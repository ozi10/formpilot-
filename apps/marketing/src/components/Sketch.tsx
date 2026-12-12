import { useMemo } from "react";
import rough from "roughjs";

/**
 * Hand-drawn doodles, generated with rough.js from simple shapes and drawn on by motion.ts
 * (every stroke has pathLength 1 so a dash offset can reveal it). Seeds keep them stable between renders.
 */
const gen = rough.generator();
type G = typeof gen;
type Opts = Parameters<G["line"]>[4];
type Draw = (g: G, o: Opts) => ReturnType<G["line"]>[];

const INK = "#1b1a17", BLUE = "#c8460a";

function Sketch({ draw, vb, className = "", seed = 1, color = INK, width = 2.1, text, style }: { draw: Draw; vb: [number, number]; className?: string; seed?: number; color?: string; width?: number; text?: { x: number; y: number; t: string; size?: number; rotate?: number; color?: string }; style?: React.CSSProperties }) {
  const paths = useMemo(() => draw(gen, { seed, roughness: 1.3, bowing: 1.1, stroke: color, strokeWidth: width, disableMultiStroke: false }).flatMap((d) => gen.toPaths(d)), [draw, seed, color, width]);
  return (
    <svg data-sketch viewBox={`0 0 ${vb[0]} ${vb[1]}`} className={`pointer-events-none select-none ${className}`} style={style} aria-hidden="true" fill="none">
      {paths.map((p, i) => <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={0} />)}
      {text && <text data-sketch-text x={text.x} y={text.y} fontSize={text.size ?? 26} fill={text.color ?? color} className="hand" textAnchor="middle" transform={text.rotate ? `rotate(${text.rotate} ${text.x} ${text.y})` : undefined}>{text.t}</text>}
    </svg>
  );
}

type P = { className?: string; seed?: number; style?: React.CSSProperties };

const bubble: Draw = (g, o) => [g.ellipse(80, 48, 148, 84, o), g.path("M46 84 C40 98 30 104 20 108 C40 106 56 98 64 88", o)];
export const Bubble = ({ t = "hot lead!", ...p }: P & { t?: string }) => <Sketch draw={bubble} vb={[160, 116]} text={{ x: 80, y: 57, t, size: 30, rotate: -6 }} {...p} />;

const envelope: Draw = (g, o) => [g.rectangle(10, 44, 96, 62, o), g.linearPath([[10, 46], [58, 82], [106, 46]], o), g.path("M78 38 C66 26 78 16 72 4 C90 12 98 26 90 38 C88 30 82 30 78 38Z", o)];
export const Envelope = (p: P) => <Sketch draw={envelope} vb={[116, 114]} {...p} />;

const flake: Draw = (g, o) => {
  const out: ReturnType<G["line"]>[] = [];
  for (const a of [0, 60, 120]) {
    const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    out.push(g.line(50 - 38 * c, 50 - 38 * s, 50 + 38 * c, 50 + 38 * s, o));
    for (const k of [1, -1]) { const x = 50 + 26 * c * k, y = 50 + 26 * s * k; out.push(g.linearPath([[x - 8 * s + 6 * c * k, y + 8 * c + 6 * s * k], [x, y], [x + 8 * s + 6 * c * k, y - 8 * c + 6 * s * k]], o)); }
  }
  return out;
};
export const Flake = (p: P) => <Sketch draw={flake} vb={[100, 100]} {...p} />;

const star: Draw = (g, o) => { const pts: [number, number][] = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 40, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]); } return [g.polygon(pts, o)]; };
export const Star = (p: P) => <Sketch draw={star} vb={[100, 100]} {...p} />;

const plane: Draw = (g, o) => [g.polygon([[8, 52], [112, 10], [74, 100], [56, 66]], o), g.line(56, 66, 112, 10, o), g.path("M8 80 C-6 96 14 108 30 102", { ...o, strokeLineDash: [6, 8] })];
export const Plane = (p: P) => <Sketch draw={plane} vb={[120, 112]} {...p} />;

const tick: Draw = (g, o) => [g.rectangle(8, 18, 64, 64, o), g.linearPath([[22, 50], [38, 66], [84, 6]], { ...o, stroke: BLUE, strokeWidth: 3 })];
export const TickBox = (p: P) => <Sketch draw={tick} vb={[92, 90]} {...p} />;

const arrow: Draw = (g, o) => [g.path("M6 10 C36 -2 66 26 40 40 C22 50 22 22 50 30 C74 38 84 58 92 74", o), g.linearPath([[78, 68], [93, 76], [96, 60]], o)];
export const Curl = (p: P & { color?: string }) => <Sketch draw={arrow} vb={[104, 84]} {...p} />;

const bin: Draw = (g, o) => [g.linearPath([[16, 30], [24, 102], [76, 102], [84, 30]], o), g.line(8, 28, 92, 26, o), g.rectangle(38, 14, 24, 12, o), g.line(38, 44, 40, 88, o), g.line(50, 44, 50, 88, o), g.line(62, 44, 60, 88, o)];
export const Bin = (p: P) => <Sketch draw={bin} vb={[100, 110]} {...p} />;

const dashes: Draw = (g, o) => [g.line(4, 30, 40, 4, o), g.line(22, 44, 58, 20, o), g.line(44, 56, 70, 40, o)];
export const Dashes = (p: P) => <Sketch draw={dashes} vb={[74, 60]} color={BLUE} width={3} {...p} />;

/** A short pointer that sits beside a handwritten note. */
const point: Draw = (g, o) => [g.path("M4 6 C30 4 50 14 62 34", o), g.linearPath([[50, 30], [63, 36], [64, 22]], o)];
export const Pointer = (p: P) => <Sketch draw={point} vb={[70, 40]} color={BLUE} width={2} {...p} />;

/** Hand-drawn squiggle under a word in a headline. */
export function Squiggle({ children }: { children: React.ReactNode }) {
  return (
    <span className="squiggle">{children}
      <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true" data-sketch>
        <path d="M2 9 C 14 2, 22 2, 30 9 S 46 16, 56 9 S 72 2, 82 9 S 98 16, 108 9 S 124 2, 134 9 S 150 16, 160 9 S 176 2, 186 9 L 198 7" stroke={BLUE} strokeWidth="3.2" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={0} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** Yellow marker highlight. motion.ts sweeps it in when it scrolls into view. */
export const Mark = ({ children }: { children: React.ReactNode }) => <span className="mark" data-mark>{children}</span>;

/** Rough ink edge for rubber stamps. Mounted once in App. */
export function InkFilter() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" /></filter>
    </svg>
  );
}

const STAMP_TONE = { warm: "var(--color-accent)", cold: "var(--color-cold)", spam: "#8a857c", ink: "var(--color-ink)" } as const;
/** A rubber stamp. motion.ts thumps it down (scale and fade) when it appears. */
export function Stamp({ children, sub, tone = "warm", rotate = -8, size = 15, className = "" }: { children: string; sub?: string; tone?: keyof typeof STAMP_TONE; rotate?: number; size?: number; className?: string }) {
  return (
    <span data-stamp className={`stamp ${className}`} style={{ color: STAMP_TONE[tone], fontSize: size, rotate: `${rotate}deg` }}>
      {children}{sub && <small>{sub}</small>}
    </span>
  );
}
