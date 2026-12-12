import { FORM_TEMPLATES } from "@formpilot/shared";
import { authenticate, json, unauthorized } from "@/lib/apitoken";

export async function GET(req: Request) {
  if (!(await authenticate(req))) return unauthorized();
  return json({ templates: FORM_TEMPLATES.map((t) => ({ id: t.id, name: t.name, group: t.group, description: t.blurb, questions: t.fields.length })) });
}
