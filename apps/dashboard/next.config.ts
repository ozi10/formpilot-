import type { NextConfig } from "next";

// Safe on every page: nothing here blocks Next's own scripts, but the app can no longer be framed or post forms elsewhere.
const headers = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const config: NextConfig = {
  transpilePackages: ["@formpilot/shared", "fillin-mcp"],
  poweredByHeader: false,
  headers: async () => [{ source: "/((?!f/).*)", headers }],
};
export default config;
