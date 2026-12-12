/** The submit API. Set VITE_API_URL at build time. */
export const API_URL = (import.meta.env.VITE_API_URL ?? "https://api.fillin.so").replace(/\/$/, "");
