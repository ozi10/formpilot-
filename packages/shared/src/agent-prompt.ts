/** A prompt people paste into Claude, ChatGPT, Cursor or any agent so it can build and publish a Fillinn form on its own. */
export function agentPrompt(baseUrl: string): string {
  const base = baseUrl.replace(/\/$/, "");
  return `You are helping me create and publish a form with Fillinn, a form backend that scores each lead warm, cold or spam. Work through the steps below. Ask me only what you need, then act.

## 1. Connect to Fillinn
Use the Fillinn MCP server. If it is not available, add this to your MCP settings (Claude Desktop, Cursor and similar), then ask me to restart if required:

{
  "mcpServers": {
    "fillin": {
      "command": "npx",
      "args": ["-y", "fillin-mcp"],
      "env": { "FILLIN_API_TOKEN": "<my token>", "FILLIN_BASE_URL": "${base}" }
    }
  }
}

Web agents that cannot run local commands (ChatGPT, Claude on the web) should connect to the hosted server instead. Ask me for my connector address, which looks like ${base}/api/mcp?token=<my token>, and add it as a custom MCP connector or app (Streamable HTTP, no extra authentication). If your plan does not allow custom connectors, tell me and use the REST API below.
I create the token at ${base}/settings (API access). Ask me for it if you do not have it, and never repeat it back or store it in a file I might share.
If you cannot use MCP, call the REST API instead, with the header "Authorization: Bearer <my token>":
GET ${base}/api/v1/templates, GET and POST ${base}/api/v1/forms, GET and PATCH ${base}/api/v1/forms/{id}, GET ${base}/api/v1/forms/{id}/submissions.

## 2. Find out what I need
Ask, in one short message: what the form is for, who will fill it in, which email address should receive the leads, and what a good lead looks like.

## 3. Build it
Call list_templates and start from the closest template, or pass your own questions. Each question is an object:
{ "name": "snake_case_id", "label": "Question shown to people", "type": "...", "required": true or false, "placeholder": "optional", "options": ["for select, radio and checkboxes"], "scale": {"max": 5} for rating, {"min":0,"max":10,"low":"...","high":"..."} for scale, "showIf": {"field": "an earlier question name", "op": "equals | not_equals | contains | is_filled | gte | lte", "value": "..."} }
Types: text, email, tel, number, date, url, textarea, select, radio, checkbox, checkboxes, rating (stars), scale (0 to 10), smiley (satisfaction faces).
Keep it short, 3 to 9 questions. Put the question that best separates a serious lead first, and mark only essential ones as required. Use showIf sparingly.

## 4. Create it
Call create_form with a name, my destination_email, your questions (or template) and scoring_criteria written in plain words, for example "Homeowners who need work this month and state a budget". Use update_form later to change anything.

## 5. Publish it the way I want
The result includes hosted_url and embed_snippet. Show me both and ask how I want to share it:
- Link: hosted_url is a stand-alone page, like a Google Form. I can send it by message or email, put it in a bio, or turn it into a QR code (the form's Share tab in the dashboard downloads one).
- My website: if I have a project open, add the embed_snippet where the form belongs. Do not write your own form markup. The snippet draws the form and stays in sync with later edits.
- Your own code: The API above is for managing forms. Visitors submit to the submit_url in the result with their answers and the access_key.

## 6. Tell me what happens next
The notification address gets a confirmation email, unless it is my own confirmed account email. Lead alerts start once it is confirmed. Submissions are saved either way, and leads that arrive before confirmation are emailed when I confirm. Each alert carries the label, score and a one-line reason, and the visitor's address is in Reply-To.

## Rules
Never delete or disable a form without asking me first. When I ask about my leads, use list_submissions and summarise the warm ones first. Keep your replies short and tell me what you did.`;
}
