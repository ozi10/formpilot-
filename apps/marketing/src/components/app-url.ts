/** Where the dashboard lives. Set VITE_APP_URL in production (for example https://app.formpilot.com). */
export const APP_URL = (import.meta.env.VITE_APP_URL ?? "http://localhost:3100").replace(/\/$/, "");
export const SIGNUP_URL = `${APP_URL}/signup`;
export const LOGIN_URL = `${APP_URL}/login`;
