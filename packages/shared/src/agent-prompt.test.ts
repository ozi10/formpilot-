import { describe, expect, it } from "vitest";
import { agentPrompt } from "./agent-prompt";
import { FIELD_TYPES, CONDITION_OPS } from "./fields";

describe("agentPrompt", () => {
  const p = agentPrompt("https://app.example.com/");
  it("uses the base address without a double slash", () => {
    expect(p).toContain('"FILLIN_BASE_URL": "https://app.example.com"');
    expect(p).toContain("https://app.example.com/settings");
    expect(p).not.toContain("com//");
  });
  it("names every field type and condition operator so it cannot drift from the schema", () => {
    for (const t of FIELD_TYPES) expect(p).toContain(t);
    for (const o of CONDITION_OPS) expect(p).toContain(o);
  });
  it("mentions the real package and every MCP tool it relies on", () => {
    for (const w of ["fillin-mcp", "list_templates", "create_form", "update_form", "list_submissions"]) expect(p).toContain(w);
  });
});
