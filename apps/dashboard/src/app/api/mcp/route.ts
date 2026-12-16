import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { buildServer, type Call } from "fillin-mcp/tools";
import { authenticate } from "@/lib/apitoken";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const base = () => (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
const rpcError = (status: number, message: string) =>
  new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32001, message }, id: null }), { status, headers: { "content-type": "application/json", "www-authenticate": 'Bearer realm="fillin"' } });

/**
 * Hosted MCP server, for agents that cannot run a local one (ChatGPT, Claude on the web).
 * The token comes from the Authorization header, or from ?token= for connectors that only take a URL.
 * Every tool call is made as the token's owner through the same REST API, so the same limits apply.
 */
async function handle(req: Request) {
  const url = new URL(req.url);
  const bearer = req.headers.get("authorization");
  const token = bearer?.startsWith("Bearer ") ? bearer.slice(7) : url.searchParams.get("token");
  if (!token) return rpcError(401, "Missing token. Create one under API access in the dashboard.");
  const authed = new Request(req.url, { headers: { authorization: `Bearer ${token}` } });
  if (!(await authenticate(authed))) return rpcError(401, "Invalid or revoked token.");

  const call: Call = async (method, path, body) => {
    try {
      const res = await fetch(`${base()}/api/v1${path}`, {
        method, headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(25_000),
      });
      return { content: [{ type: "text", text: await res.text() }], isError: !res.ok };
    } catch (e) {
      return { content: [{ type: "text", text: `Fillinn API unreachable: ${String(e)}` }], isError: true };
    }
  };

  const server = buildServer(call);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
