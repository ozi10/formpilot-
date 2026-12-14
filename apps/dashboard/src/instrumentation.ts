import { initReporting, reportError } from "@formpilot/shared";

/** Server-side error reporting. Does nothing until SENTRY_DSN is set. Reports carry no request data (see shared/report.ts). */
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  initReporting({ dsn: process.env.SENTRY_DSN, environment: process.env.NODE_ENV ?? "production" });
}

export function onRequestError(err: unknown, _request: unknown, context: { routerKind?: string; routePath?: string; routeType?: string }) {
  // The route pattern (for example /forms/[id]), never the real address, so ids and keys stay out of reports.
  reportError(`${context.routeType ?? "route"}:${context.routePath ?? "unknown"}`, err);
}
