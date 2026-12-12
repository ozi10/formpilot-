import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
export { gsap, ScrollTrigger };

/** Matches --ease-out in index.css: strong ease-out, never ease-in. */
const OUT = "power4.out";
const HEADER = 64;

const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

/** Anchor clicks scroll with an ease-in-out tween scaled to distance. A wheel or touch input cancels it. */
function onAnchorClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute("href")!;
  const target = hash === "#top" ? document.body : document.querySelector<HTMLElement>(hash);
  if (!target) return;
  e.preventDefault();
  const y = hash === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY - HEADER + 1;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dist = Math.abs(y - window.scrollY);
  history.pushState(null, "", hash);
  if (reduce || dist < 4) window.scrollTo(0, y);
  else gsap.to(window, { scrollTo: { y, autoKill: true }, duration: gsap.utils.clamp(0.5, 1.1, dist / 2200), ease: "power3.inOut", overwrite: true });
  if (hash !== "#top") { target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true }); }
}

export function initMotion(): () => void {
  document.addEventListener("click", onAnchorClick);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero: one entrance. Headline leads, the rest follow; the card's rows overlap in a wave.
    const tl = gsap.timeline({ defaults: { ease: OUT } });
    tl.from('[data-hero="h1"]', { y: 16, opacity: 0, duration: 0.7 })
      .from('[data-hero="p"]', { y: 10, opacity: 0, duration: 0.6 }, 0.08)
      .from('[data-hero="cta"]', { y: 8, opacity: 0, duration: 0.55 }, 0.16)
      .from('[data-hero="note"]', { opacity: 0, duration: 0.5 }, 0.26)
      .from('[data-hero="card"]', { y: 20, opacity: 0, duration: 0.8 }, 0.12)
      .from('[data-hero="row"]', { y: 8, opacity: 0, duration: 0.5, stagger: { amount: 0.3, ease: "power2.out" } }, 0.4);
    $$('[data-marker="hero"]').forEach((m) => tl.fromTo(m, { left: "0%" }, { left: `${m.dataset.score}%`, duration: 0.9 }, 0.55));

    // Sketches are drawn stroke by stroke, like a pen. The hero's draw with the entrance; the rest when they scroll in.
    const draw = (svg: Element, delay = 0) => {
      const strokes = $$<SVGPathElement>("path", svg), words = $$("[data-sketch-text]", svg);
      const t = gsap.timeline({ delay, paused: true });
      t.fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55, ease: "power2.inOut", stagger: 0.12 });
      if (words.length) t.from(words, { opacity: 0, duration: 0.4 }, "-=0.2");
      gsap.set(strokes, { strokeDashoffset: 1 });
      return t;
    };
    const hero = document.getElementById("top");
    $$("[data-sketch]").forEach((svg, i) => {
      if (hero?.contains(svg)) { draw(svg, 0.5 + (i % 8) * 0.09).play(); return; }
      const t = draw(svg);
      ScrollTrigger.create({ trigger: svg, start: "top 88%", once: true, onEnter: () => t.play() });
    });
    // Rubber stamps thump down: big and faint, then pressed flat. Hero stamps land after their ticket.
    $$("[data-stamp]").forEach((s, i) => {
      const inHero = hero?.contains(s);
      const t = gsap.fromTo(s, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 0.92, duration: 0.42, ease: "back.out(2.2)", paused: !inHero, delay: inHero ? 0.9 + i * 0.28 : 0.15 });
      if (!inHero) ScrollTrigger.create({ trigger: s, start: "top 88%", once: true, onEnter: () => t.play() });
    });
    // Marker highlights sweep in left to right.
    $$("[data-mark]").forEach((m) => {
      m.dataset.on = "false";
      ScrollTrigger.create({ trigger: m, start: "top 85%", once: true, onEnter: () => setTimeout(() => (m.dataset.on = "true"), 250) });
    });

    // Sections: each group enters once, the first child travels furthest, delays are not uniform.
    $$("[data-group]").forEach((g) => {
      gsap.from(Array.from(g.children), {
        opacity: 0, y: (i) => (i === 0 ? 18 : 10), duration: 0.7, ease: OUT, stagger: { amount: 0.22, ease: "power2.out" },
        scrollTrigger: { trigger: g, start: "top 85%", once: true },
      });
    });

    // The score in the email example counts up when it arrives.
    $$('[data-marker="scroll"]').forEach((m) =>
      gsap.fromTo(m, { left: "0%" }, { left: `${m.dataset.score}%`, duration: 1, ease: OUT, scrollTrigger: { trigger: m, start: "top 88%", once: true } }));
    $$("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count), o = { v: 0 };
      el.textContent = "0";
      gsap.to(o, { v: to, duration: 1, ease: OUT, onUpdate: () => { el.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });

    // The pipeline diagram is drawn by the scroll: each connector draws, then the node it reaches appears.
    $$("[data-flow]").forEach((svg) => {
      const steps = new Map<number, SVGElement[]>();
      $$<SVGElement>("[data-step]", svg).forEach((el) => { const s = Number(el.dataset.step); steps.set(s, [...(steps.get(s) ?? []), el]); });
      const t = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 80%", end: "bottom 55%", scrub: 0.6 } });
      [...steps.keys()].sort((a, b) => a - b).forEach((s) => {
        const els = steps.get(s)!;
        const paths = els.filter((e) => e.dataset.kind === "path"), nodes = els.filter((e) => e.dataset.kind !== "path");
        if (paths.length) t.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1 }, s);
        if (nodes.length) t.from(nodes, { opacity: 0, y: 8, duration: 0.7, ease: OUT, stagger: 0.12 }, s + (paths.length ? 0.8 : 0));
      });
    });

    // Hero card drifts slightly slower than the page on wide screens. Decorative, and off on touch.
    const wide = gsap.matchMedia();
    wide.add("(min-width: 1024px) and (hover: hover)", () => {
      gsap.to("[data-parallax]", { y: -28, ease: "none", scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: 0.6 } });
    });
    return () => wide.revert();
  });

  return () => { document.removeEventListener("click", onAnchorClick); mm.revert(); };
}
