import { buildHtml, sampleSubmission, type FormField } from "@formpilot/shared";

/** One line. The form is drawn from the fields saved in the dashboard, so later edits need no re-paste. */
export const embedSnippet = (key: string, api: string) => `<script src="${api}/embed.js" data-key="${key}" async></script>`;

export const htmlSnippet = (fields: FormField[], key: string, api: string) => buildHtml(fields, key, api);

export const fetchSnippet = (fields: FormField[], key: string, api: string) => `const res = await fetch("${api}/submit", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    access_key: "${key}",
${Object.entries(sampleSubmission(fields, "jordan@example.com")).map(([k, v]) => `    ${/^[a-z_]\w*$/i.test(k) ? k : JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n")}
  }),
});
const { success } = await res.json();`;
