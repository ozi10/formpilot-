import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pg from "pg";
import { startTestDb, type TestDb } from "./harness";

let t: TestDb;
const A = "user-a", B = "user-b";
const WA = "11111111-1111-1111-1111-111111111111", WB = "22222222-2222-2222-2222-222222222222";
const FA = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", FB = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const KEY_A = "keyaaaaaaaaaaaaaaaaaaaa", KEY_B = "keybbbbbbbbbbbbbbbbbbbb";

beforeAll(async () => {
  t = await startTestDb();
  await t.owner(`
    insert into "user"(id,name,email) values ('${A}','A','a@x.com'),('${B}','B','b@x.com');
    insert into workspaces(id,name) values ('${WA}','A ws'),('${WB}','B ws');
    insert into members(workspace_id,user_id) values ('${WA}','${A}'),('${WB}','${B}');
    insert into forms(id,workspace_id,access_key,name,destination_email) values
      ('${FA}','${WA}','${KEY_A}','A form','a@x.com'),('${FB}','${WB}','${KEY_B}','B form','b@x.com');
    insert into submissions(form_id,workspace_id,fields,fields_hash) values
      ('${FA}','${WA}','{"n":"a"}','h1'),('${FB}','${WB}','{"n":"b"}','h2');
    insert into usage_counters(workspace_id,month,submissions) values ('${WA}','2026-12-01',3),('${WB}','2026-12-01',9);
    insert into api_keys(workspace_id,name,key_hash) values ('${WA}','k','ha'),('${WB}','k','hb');
    insert into suppressions(workspace_id,email,reason) values ('${WB}','x@y.com','bounce');
    insert into audit_logs(workspace_id,action) values ('${WB}','form.create');
  `);
}, 120_000);
afterAll(async () => { await t?.stop(); });

const TABLES = ["workspaces", "members", "forms", "submissions", "usage_counters", "api_keys", "audit_logs", "label_corrections", "suppressions"];

describe("dashboard role (app_user)", () => {
  it("sees only its own workspace data", async () => {
    await t.asUser(A, async (q) => {
      expect((await q("select id from workspaces")).rows.map((r) => r.id)).toEqual([WA]);
      expect((await q("select id from forms")).rows.map((r) => r.id)).toEqual([FA]);
      expect((await q("select fields from submissions")).rows).toEqual([{ fields: { n: "a" } }]);
      expect((await q("select submissions from usage_counters")).rows).toEqual([{ submissions: 3 }]);
      expect((await q("select id from api_keys")).rows).toHaveLength(1);
      expect((await q("select * from suppressions")).rows).toHaveLength(0);
      expect((await q("select * from audit_logs")).rows).toHaveLength(0);
      expect((await q("select user_id from members")).rows).toEqual([{ user_id: A }]);
    });
  });

  it("cannot read workspace B by id, key, or join", async () => {
    await t.asUser(A, async (q) => {
      expect((await q("select 1 from forms where id = $1", [FB])).rows).toHaveLength(0);
      expect((await q("select 1 from forms where access_key = $1", [KEY_B])).rows).toHaveLength(0);
      expect((await q("select 1 from submissions s join forms f on f.id = s.form_id where f.workspace_id = $1", [WB])).rows).toHaveLength(0);
    });
  });

  it("with no signed-in user, every table is empty", async () => {
    await t.asUser(null, async (q) => {
      for (const table of TABLES) expect((await q(`select 1 from ${table}`)).rows, table).toHaveLength(0);
    });
  });

  it("cannot insert a form into workspace B", async () => {
    await t.asUser(A, async (q) => {
      await expect(q("insert into forms(workspace_id,access_key,name,destination_email) values ($1,'newkeynewkeynewkey1','x','a@x.com')", [WB])).rejects.toThrow(/row-level security/);
    });
  });

  it("can create, edit and delete a form in its own workspace", async () => {
    await t.asUser(A, async (q) => {
      await q("insert into forms(workspace_id,access_key,name,destination_email) values ($1,'ownkeyownkeyownkey1','mine','a@x.com')", [WA]);
      expect((await q("update forms set name = 'renamed' where access_key = 'ownkeyownkeyownkey1'")).rowCount).toBe(1);
      expect((await q("delete from forms where access_key = 'ownkeyownkeyownkey1'")).rowCount).toBe(1);
    });
  });

  it("cannot update or delete B's rows (silently matches nothing)", async () => {
    await t.asUser(A, async (q) => {
      expect((await q("update forms set name = 'pwned' where id = $1", [FB])).rowCount).toBe(0);
      expect((await q("delete from forms where id = $1", [FB])).rowCount).toBe(0);
      expect((await q("delete from submissions where workspace_id = $1", [WB])).rowCount).toBe(0);
    });
  });

  it("cannot move its own form into workspace B", async () => {
    await t.asUser(A, async (q) => {
      await expect(q("update forms set workspace_id = $1 where id = $2", [WB, FA])).rejects.toThrow(/row-level security/);
    });
  });

  it("cannot forge submissions, usage, or its own plan", async () => {
    await t.asUser(A, async (q) => {
      await expect(q("insert into submissions(form_id,workspace_id,fields,fields_hash) values ($1,$2,'{}','h')", [FA, WA])).rejects.toThrow(/permission denied/);
    });
    await t.asUser(A, async (q) => { await expect(q("update usage_counters set submissions = 0")).rejects.toThrow(/permission denied/); });
    await t.asUser(A, async (q) => { await expect(q("update workspaces set plan = 'business'")).rejects.toThrow(/permission denied/); });
  });

  it("cannot touch auth tables", async () => {
    await t.asUser(A, async (q) => { await expect(q('select * from "user"')).rejects.toThrow(/permission denied/); });
    await t.asUser(A, async (q) => { await expect(q("select * from session")).rejects.toThrow(/permission denied/); });
  });

  it("cannot call increment-style writes through the waitlist", async () => {
    await t.asUser(A, async (q) => { await expect(q("select * from waitlist")).rejects.toThrow(/permission denied/); });
  });
});

describe("submit Worker role", () => {
  it("can look up a form by key, save a submission, and upsert usage", async () => {
    await t.asWorker(async (q) => {
      const f = (await q("select f.id, f.workspace_id, w.plan from forms f join workspaces w on w.id = f.workspace_id where f.access_key = $1", [KEY_A])).rows[0];
      expect(f.id).toBe(FA);
      const ins = await q("insert into submissions(form_id,workspace_id,fields,fields_hash) values ($1,$2,'{\"m\":1}','h9') returning id", [f.id, f.workspace_id]);
      expect(ins.rows[0].id).toBeTruthy();
      await q("insert into usage_counters(workspace_id,month,submissions) values ($1,'2026-12-01',1) on conflict (workspace_id,month) do update set submissions = usage_counters.submissions + 1", [WA]);
      expect((await q("select submissions from usage_counters where workspace_id = $1", [WA])).rows[0].submissions).toBe(4);
    });
  });
  it("cannot attach a submission to a form in another workspace", async () => {
    await t.asWorker(async (q) => {
      await expect(q("insert into submissions(form_id,workspace_id,fields,fields_hash) values ($1,$2,'{}','h')", [FA, WB])).rejects.toThrow(/foreign key/);
    });
  });
  it("cannot read members, api keys, auth tables, or edit forms", async () => {
    await t.asWorker(async (q) => { await expect(q("select * from members")).rejects.toThrow(/permission denied/); });
    await t.asWorker(async (q) => { await expect(q("select * from api_keys")).rejects.toThrow(/permission denied/); });
    await t.asWorker(async (q) => { await expect(q('select * from "user"')).rejects.toThrow(/permission denied/); });
    await t.asWorker(async (q) => { await expect(q("update forms set disabled = true")).rejects.toThrow(/permission denied/); });
  });
  it("can add to the waitlist but not read it", async () => {
    await t.asWorker(async (q) => { await q("insert into waitlist(email) values ('w@x.com')"); });
    await t.asWorker(async (q) => { await expect(q("select email from waitlist")).rejects.toThrow(/permission denied/); });
    await t.owner("insert into waitlist(email) values ('dupe@x.com')");
    await t.asWorker(async (q) => { await expect(q("insert into waitlist(email) values ('dupe@x.com')")).rejects.toMatchObject({ code: "23505" }); });
    await t.asWorker(async (q) => { await expect(q("select * from waitlist")).rejects.toThrow(/permission denied/); });
  });
});

describe("schema", () => {
  it("api_keys stores only a hash", async () => {
    const cols = (await t.owner("select column_name from information_schema.columns where table_name = 'api_keys'")) as pg.QueryResult;
    const names = cols.rows.map((r) => r.column_name);
    expect(names).toContain("key_hash");
    expect(names).not.toContain("key");
    expect(names).not.toContain("secret");
  });
  it("every tenant table has RLS enabled", async () => {
    const r = (await t.owner("select relname, relrowsecurity from pg_class where relname = any($1)", [[...TABLES, "waitlist"]])) as pg.QueryResult;
    for (const row of r.rows) expect(row.relrowsecurity, row.relname).toBe(true);
    expect(r.rows).toHaveLength(TABLES.length + 1);
  });
  it("rejects malformed access keys and non-https redirects", async () => {
    await expect(t.owner(`insert into forms(workspace_id,access_key,name,destination_email) values ('${WA}','short','x','a@x.com')`)).rejects.toThrow();
    await expect(t.owner(`insert into forms(workspace_id,access_key,name,destination_email,redirect_url) values ('${WA}','okkeyokkeyokkeyokkey','x','a@x.com','javascript:alert(1)')`)).rejects.toThrow();
  });
});
