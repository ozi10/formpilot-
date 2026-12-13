/**
 * Cookie and tracking consent. Nothing but strictly necessary storage runs until the visitor accepts.
 * Analytics (Umami) and error reporting (Sentry) start only after "Accept", and stop if the choice is changed.
 */
const KEY = "fillin-consent";
const UMAMI_SRC = import.meta.env.VITE_UMAMI_SRC ?? "https://cloud.umami.is/script.js";
const UMAMI_ID = import.meta.env.VITE_UMAMI_ID as string | undefined;
const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;
const ENVIRONMENT = (import.meta.env.MODE as string);

export type Choice = "accepted" | "rejected" | null;
export const OPEN_EVENT = "fillin:open-consent";

export function getConsent(): Choice {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { v?: number; analytics?: boolean } | null;
    return v?.v === 1 ? (v.analytics ? "accepted" : "rejected") : null;
  } catch {
    return null;
  }
}

let sentry: typeof import("@sentry/browser") | null = null;

function startTracking() {
  if (UMAMI_ID && !document.querySelector("script[data-fillin-umami]")) {
    localStorage.removeItem("umami.disabled");
    const s = document.createElement("script");
    s.defer = true; s.src = UMAMI_SRC; s.dataset.websiteId = UMAMI_ID; s.dataset.doNotTrack = "true"; s.setAttribute("data-fillin-umami", "");
    document.head.appendChild(s);
  }
  if (SENTRY_DSN && !sentry) {
    import("@sentry/browser").then((m) => {
      if (getConsent() !== "accepted") return;
      m.init({ dsn: SENTRY_DSN, environment: ENVIRONMENT, tracesSampleRate: 0, ignoreErrors: ["ResizeObserver loop"] });
      sentry = m;
    });
  }
}

function stopTracking() {
  localStorage.setItem("umami.disabled", "1"); // Umami's own off switch, honoured on the next event
  document.querySelector("script[data-fillin-umami]")?.remove();
  void sentry?.close();
  sentry = null;
}

/** Applies the stored choice. Call once on load. */
export function applyConsent() {
  if (getConsent() === "accepted") startTracking(); else stopTracking();
}

export function setConsent(accept: boolean) {
  localStorage.setItem(KEY, JSON.stringify({ v: 1, analytics: accept, at: Date.now() }));
  applyConsent();
}
