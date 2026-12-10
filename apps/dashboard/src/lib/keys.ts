import { randomBytes } from "node:crypto";

/** 24 random bytes as base64url: 32 chars, within the 16-64 [A-Za-z0-9_-] the schema requires. */
export const newAccessKey = () => randomBytes(24).toString("base64url");
