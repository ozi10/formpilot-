/** Where the dashboard lives. Set VITE_APP_URL in production (for example https://app.fillinn.in). */
export const APP_URL = (import.meta.env.VITE_APP_URL ?? "http://localhost:3100").replace(/\/$/, "");
export const SIGNUP_URL = `${APP_URL}/signup`;
export const LOGIN_URL = `${APP_URL}/login`;

/** Our own forms, built with Fillinn. Access keys are public by design (they sit in every embed). */
export const CONTACT_URL = `${APP_URL}/f/LWXNnhgYMSLkwV9c6ouwuj7jtaoLl3PE`;
export const FEEDBACK_URL = `${APP_URL}/f/QdJuIvmJ1MUwkwENl4QJXiHexlOEDhp3`;
