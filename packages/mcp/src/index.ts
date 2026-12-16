import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { buildServer, type Result } from "./tools";

const token = process.env.FILLIN_API_TOKEN;
const base = (process.env.FILLIN_BASE_URL ?? "").replace(/\/$/, "");
if (!token || !base) {
  console.error("Set FILLIN_API_TOKEN (create one under API access in the dashboard) and FILLIN_BASE_URL (your dashboard address).");
  process.exit(1);
}

async function call(method: string, path: string, body?: unknown): Promise<Result> {
  try {
    const res = await fetch(`${base}/api/v1${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20_000),
    });
    const text = await res.text();
    return { content: [{ type: "text", text }], isError: !res.ok };
  } catch (e) {
    return { content: [{ type: "text", text: `Could not reach Fillinn at ${base}: ${String(e)}` }], isError: true };
  }
}

const server = buildServer(call);
await server.connect(new StdioServerTransport());
