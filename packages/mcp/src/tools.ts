import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export type Result = { content: { type: "text"; text: string }[]; isError?: boolean };
/** Sends one request to the Fillinn REST API as the token's owner. */
export type Call = (method: string, path: string, body?: unknown) => Promise<Result>;

const FIELD_HELP =
  "Each question: { name (snake_case id), label, type, required, placeholder?, options? (for select/radio/checkboxes), scale? ({min,max,low,high} for scale; {max} for rating), showIf? ({field, op, value}; the field must be an earlier question; op is equals, not_equals, contains, is_filled, gte or lte) }. " +
  "Types: text, email, tel, number, date, url, textarea, select, radio, checkbox, checkboxes, rating (stars), scale (0-10 opinion scale), smiley (satisfaction faces).";

export function buildServer(call: Call): McpServer {
  const server = new McpServer({ name: "fillin", version: "0.1.0" });
  // The SDK's tool typings recurse so deeply that TypeScript gives up, so tools go through a loose signature. The zod schemas still validate at runtime.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tool = (name: string, config: unknown, cb: (args: any) => Promise<Result>): void => { (server as unknown as { registerTool: (n: string, c: unknown, f: unknown) => void }).registerTool(name, config, cb); };

tool("list_templates", { description: "List the form templates available when creating a form (contact, customer feedback, job application, RSVP and more)." }, () => call("GET", "/templates"));

tool("list_forms", { description: "List the forms in the workspace with their share links and submission counts." }, () => call("GET", "/forms"));

tool(
  "get_form",
  { description: "Get one form: its questions, design, stand-alone page link and embed snippet.", inputSchema: { form_id: z.string().uuid() } },
  ({ form_id }) => call("GET", `/forms/${form_id}`),
);

tool(
  "create_form",
  {
    description: `Create a form. Start from a template id (see list_templates) or pass your own questions. The notification address gets a confirmation email; alerts start once it is confirmed. The result includes hosted_url, a stand-alone page you can send to people like a Google Form, and an embed_snippet for a website. ${FIELD_HELP}`,
    inputSchema: {
      name: z.string().min(1).max(120).describe("Internal name, also used in email subjects"),
      destination_email: z.string().email().describe("Where lead alerts are sent"),
      template: z.string().optional().describe("Template id, for example feedback or job. Ignored when fields is given"),
      fields: z.array(z.record(z.string(), z.any())).max(30).optional().describe("The questions"),
      scoring_criteria: z.string().max(2000).optional().describe("What makes a good lead, for AI scoring"),
    },
  },
  (args) => call("POST", "/forms", args),
);

tool(
  "update_form",
  {
    description: `Change a form. Only the properties you pass change. Passing fields replaces all questions, so call get_form first and send the full list. ${FIELD_HELP}`,
    inputSchema: {
      form_id: z.string().uuid(),
      name: z.string().min(1).max(120).optional(),
      destination_email: z.string().email().optional().describe("Changing it requires confirming the new address again"),
      scoring_criteria: z.string().max(2000).optional(),
      disabled: z.boolean().optional().describe("true stops the form accepting submissions"),
      scoring_paused: z.boolean().optional().describe("true pauses AI scoring for this form: leads are still saved and emailed, just without a label. false resumes it"),
      fields: z.array(z.record(z.string(), z.any())).max(30).optional(),
    },
  },
  ({ form_id, ...patch }) => call("PATCH", `/forms/${form_id}`, patch),
);

tool(
  "list_submissions",
  {
    description: "List recent submissions (leads) for a form, newest first. Use next_before from the result to get older ones.",
    inputSchema: {
      form_id: z.string().uuid(),
      label: z.enum(["warm", "cold", "spam"]).optional().describe("Only leads with this label"),
      limit: z.number().int().min(1).max(100).optional(),
      before: z.string().optional().describe("ISO time; only submissions older than this"),
    },
  },
  ({ form_id, label, limit, before }) => {
    const q = new URLSearchParams();
    if (label) q.set("label", label);
    if (limit) q.set("limit", String(limit));
    if (before) q.set("before", before);
    return call("GET", `/forms/${form_id}/submissions${q.size ? `?${q}` : ""}`);
  },
);
  return server;
}
