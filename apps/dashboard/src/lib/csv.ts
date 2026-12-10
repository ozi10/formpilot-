export interface CsvRow { created_at: string; status: string; label: string | null; score: number | null; fields: Record<string, string> }

// A visitor controls these values, so a cell that starts with a formula character would run in Excel or Sheets.
const neutralise = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const cell = (v: string | number | null | undefined) => {
  if (v === null || v === undefined) return "";
  const s = neutralise(String(v));
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(rows: CsvRow[], defs: { name: string; label: string }[] = []): string {
  // Columns follow the form's field order, then any extra keys sent through the API.
  const cols: string[] = defs.map((d) => d.name);
  const head = (c: string) => defs.find((d) => d.name === c)?.label ?? c;
  for (const r of rows) for (const k of Object.keys(r.fields)) if (!cols.includes(k)) cols.push(k);
  const lines = [["received_at", "status", "label", "score", ...cols.map(head)].map((c) => cell(c)).join(",")];
  for (const r of rows) lines.push([r.created_at, r.status, r.label, r.score, ...cols.map((c) => r.fields[c])].map(cell).join(","));
  return lines.join("\r\n") + "\r\n";
}
