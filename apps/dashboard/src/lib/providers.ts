import "server-only";

export type Provider = "google" | "github";
/** Which social sign-in buttons to show: only the ones whose keys are configured. */
export const enabledProviders = (): Provider[] => [
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? (["google"] as const) : []),
  ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET ? (["github"] as const) : []),
];
