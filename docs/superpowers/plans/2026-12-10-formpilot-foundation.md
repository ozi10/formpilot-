# FormPilot Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Update 2026-12-10: Supabase replaced by Neon + Better Auth.** Task 4 now means plain SQL migrations in `db/migrations/` (not `supabase/`), RLS policies keyed on `auth.user_id()` from Neon RLS, and pgTAP or plain-SQL isolation tests against a Neon branch or local Postgres. Task 5's real deps use `@neondatabase/serverless` with parameterized SQL (done). The Worker connects as a restricted role, never the owner. Schema must include `submissions.fields_hash` and `forms.settings.turnstile_required`.

**Goal:** Scaffold the FormPilot monorepo, then build the plan-limits module, the Supabase schema with RLS and isolation tests, and the `/submit` Cloudflare Worker (spec section 11, steps 1-4).

**Architecture:** pnpm TypeScript monorepo. Pure logic (plan limits, zod schemas) lives in `packages/shared`. The submit Worker is a thin `fetch` handler over injected dependencies (`Deps`: db, queue, turnstile, rate limiter, clock) so every spam check and the save-then-enqueue flow is unit-testable without Cloudflare or Supabase. Tenant isolation is enforced by Postgres RLS and proven with pgTAP tests run by the Supabase CLI.

**Tech Stack:** pnpm workspaces, TypeScript (strict), vitest, zod, Cloudflare Workers + Queues (wrangler), Supabase Postgres + pgTAP (`supabase test db`).

**Spec:** `docs/FORMPILOT.md` (copy of `/Users/owais/Downloads/FORMPILOT.md`). Execution order differs from spec section 11 on purpose: plan-limits (spec step 4) comes before the Worker because the Worker's counters depend on it. Phases 2-6 are out of scope.

## Global Constraints

- Plans: Free Rs 0 / 250 submissions / 50 AI scores / 1 recipient / 30 days history; Pro Rs 499 / 5,000 / 2,000 / 5 recipients / 1 year / WhatsApp 200; Business Rs 1,299 / 25,000 / 10,000 / 10 recipients / unlimited history / WhatsApp 1,000.
- Forms are unlimited on every tier; soft cap of ~50 forms on Free, not advertised.
- Never lose a lead: over quota, still store and email; pause only AI scoring. Warn at 80% and 100% of AI quota.
- Submission is saved before anything else slow; scoring never blocks the visitor.
- Access key is public; destination email never appears in HTML or responses; private API keys hashed at rest.
- Never treat Origin as authentication.
- Rate limits: public submit 10 req/min per IP.
- Spam is routed to a review state, never deleted.
- RLS enforced in the DB; Workspace A can never read Workspace B.
- Keep portable: plain PostgreSQL, standard APIs. Never use a production DB for dev/test.
- All plan limits are enforced only through `packages/shared` limits module.

## Review Focus

1. Visitor sends a JSON body with a non-string field (nested object, array, 5 MB string): expect 413/400, never a 500 or a stored oversized row.
2. Unknown or malformed access key: expect the same 404-style response as a disabled form, no information about which keys exist.
3. Form whose destination email is unverified: expect submission saved, no email enqueued, no error to the visitor.
4. Honeypot hit: expect a success-looking response to the bot, row stored with status `spam`, no scoring enqueued.
5. Redirect URL on a form-encoded POST with a `javascript:` or non-https scheme: expect it ignored and JSON returned.

---

### Task 1: Monorepo scaffold

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `vitest.workspace.ts`, `.gitignore`, `.github/workflows/ci.yml`
- Create: `packages/shared/{package.json,tsconfig.json,src/index.ts}`, `packages/scoring/{package.json,tsconfig.json,src/index.ts}`
- Create: `workers/submit-api/{package.json,tsconfig.json,wrangler.toml,src/index.ts}`, `workers/queue-consumer/{package.json,tsconfig.json,wrangler.toml,src/index.ts}`
- Create (empty placeholders with README): `apps/dashboard/`, `apps/marketing/`, `docs/`; run `supabase init` for `supabase/`
- Test: `packages/shared/src/smoke.test.ts`

**Interfaces:**
- Produces: workspace packages `@formpilot/shared`, `@formpilot/scoring`, `@formpilot/submit-api`, `@formpilot/queue-consumer`; root scripts `pnpm test`, `pnpm typecheck`.

- [ ] **Step 1:** Create the files above per spec section 9. `tsconfig.base.json` uses `strict`, `noUncheckedIndexedAccess`, `moduleResolution: bundler`. Workers depend on `@formpilot/shared` via `workspace:*`. Root scripts: `test` = `vitest run`, `typecheck` = `pnpm -r exec tsc --noEmit`.
- [ ] **Step 2:** Write `smoke.test.ts` asserting `expect(1 + 1).toBe(2)` and that `import "@formpilot/shared"` resolves.
- [ ] **Step 3:** Run `pnpm install && pnpm test && pnpm typecheck`. Expected: 1 test passes, no type errors.
- [ ] **Step 4:** CI workflow runs install, typecheck, test on push and PR.
- [ ] **Step 5:** Commit `chore: scaffold formpilot monorepo`.

---

### Task 2: Plan-limits module

**Files:**
- Create: `packages/shared/src/limits/plans.ts`, `packages/shared/src/limits/index.ts`
- Modify: `packages/shared/src/index.ts` (re-export)
- Test: `packages/shared/src/limits/limits.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type PlanId = "free" | "pro" | "business";
  type Metric = "submissions" | "aiScores" | "whatsapp";
  type Usage = Record<Metric, number>;
  const PLANS: Record<PlanId, { priceInr: number; limits: Record<Metric, number>; recipients: number; historyDays: number | null; customCriteria: boolean }>;
  type Decision = { allowed: boolean; remaining: number; warning: null | "80%" | "100%" };
  function checkLimit(plan: PlanId, metric: Metric, usage: Usage): Decision;   // "would one more fit?"
  function enforcement(plan: PlanId, metric: Metric, usage: Usage): "proceed" | "skip-ai-only" | "proceed-warn"
  function softFormCap(plan: PlanId): number | null; // free: 50, others null
  ```
  `submissions` over quota never blocks: `checkLimit("free","submissions", {submissions:250,...})` returns `allowed:false` but `enforcement` returns `"proceed"` for submissions and `"skip-ai-only"` for `aiScores`.

- [ ] **Step 1:** Write failing tests: `PLANS.free.limits` equals `{submissions:250, aiScores:50, whatsapp:0}`; pro `{5000,2000,200}`; business `{25000,10000,1000}`; recipients 1/5/10; historyDays 30/365/null; `checkLimit("free","aiScores",{aiScores:39,...}).warning` is `null`, at 40 is `"80%"`, at 50 is `"100%"` with `allowed:false`; `enforcement("free","submissions",{submissions:9999,...})` is `"proceed"`; `enforcement("pro","aiScores",{aiScores:2000,...})` is `"skip-ai-only"`; `softFormCap("free")` is 50.
- [ ] **Step 2:** Run `pnpm vitest run packages/shared/src/limits`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement per Interfaces; warning thresholds computed with integer math (`usage*100 >= limit*80`). `whatsapp` limit 0 on free means `allowed:false`, `warning:null`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5:** Commit `feat(shared): central plan limits module`.

---

### Task 3: Submission schemas in shared

**Files:**
- Create: `packages/shared/src/schemas.ts`
- Test: `packages/shared/src/schemas.test.ts`

**Interfaces:**
- Produces:
  ```ts
  const MAX_BODY_BYTES = 100_000; const MAX_FIELDS = 50; const MAX_VALUE_CHARS = 5_000;
  const accessKeySchema: z.ZodString;                 // uuid-ish, 16-64 chars [A-Za-z0-9_-]
  function parseSubmission(raw: Record<string, unknown>): { ok: true; accessKey: string; fields: Record<string,string>; honeypot: string|null; turnstileToken: string|null; redirect: string|null } | { ok: false; error: "bad_request" | "too_large" };
  function isSafeRedirect(u: string): boolean;         // https only
  ```
  Reserved keys stripped from `fields`: `access_key`, `botcheck` (honeypot), `cf-turnstile-response`, `redirect`.

- [ ] **Step 1:** Failing tests: valid form returns fields without reserved keys; non-string value (object/array) is coerced via error `bad_request`; >50 fields or any value >5,000 chars returns `too_large`; `isSafeRedirect("javascript:alert(1)")` false, `"http://x.com"` false, `"https://x.com/thanks"` true; missing/invalid access key returns `bad_request`.
- [ ] **Step 2:** Run `pnpm vitest run packages/shared/src/schemas`. Expected: FAIL.
- [ ] **Step 3:** Implement with zod; no body is trusted before this runs.
- [ ] **Step 4:** Run again. Expected: PASS.
- [ ] **Step 5:** Commit `feat(shared): submission parsing and redirect safety`.

---

### Task 4: Supabase schema and RLS

**Files:**
- Create: `supabase/migrations/0001_core.sql`, `supabase/migrations/0002_rls.sql`
- Test: `supabase/tests/rls_isolation.test.sql` (pgTAP), `supabase/tests/schema.test.sql`

**Interfaces:**
- Produces tables (spec section 9): `workspaces(id, name, plan text default 'free', created_at)`, `members(workspace_id, user_id, role)`, `forms(id, workspace_id, access_key unique, name, destination_email, destination_verified bool default false, criteria, redirect_url, settings jsonb, disabled bool default false)`, `submissions(id, form_id, workspace_id, fields jsonb, label, score, reason, confidence, status check in ('received','spam','needs_review','scored'), ip_hash, created_at)`, `usage_counters(workspace_id, month date, submissions, ai_scores, whatsapp, primary key(workspace_id, month))`, `api_keys(id, workspace_id, key_hash, revoked_at)`, `audit_logs`, `label_corrections`, `suppressions`.
- Helper: `public.is_member(ws uuid) returns boolean` (security definer, `auth.uid()` in `members`).
- Function `public.increment_usage(ws uuid, m date, metric text) returns void`, executable only by `service_role`.

- [ ] **Step 1:** Write pgTAP tests first: create users A and B with workspaces, forms, submissions; as A (`set local role authenticated`, jwt sub = A) `select count(*) from submissions` returns only A's rows; A selecting B's `forms`, `usage_counters`, `api_keys`, `suppressions` returns 0 rows; A inserting a submission with B's `workspace_id` fails; `api_keys.key_hash` has no plaintext column; anon role reads zero rows from every table; `increment_usage` is denied to `authenticated`.
- [ ] **Step 2:** Run `supabase start && supabase test db`. Expected: FAIL (tables missing).
- [ ] **Step 3:** Write migrations: enable RLS on every table, policies `using (is_member(workspace_id))` for select/update/delete; submissions insert only via service role (Worker); `forms` insert/update limited to `is_member`. Add index on `forms(access_key)` and `submissions(form_id, created_at desc)`.
- [ ] **Step 4:** Run `supabase db reset && supabase test db`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(db): core schema with RLS and isolation tests`.

---

### Task 5: `/submit` Worker

**Files:**
- Create: `workers/submit-api/src/{index.ts,handler.ts,deps.ts,spam.ts,respond.ts}`
- Modify: `workers/submit-api/wrangler.toml` (queue producer binding `SCORE_QUEUE`, vars `SUPABASE_URL`, secrets `SUPABASE_SERVICE_KEY`, `TURNSTILE_SECRET`)
- Test: `workers/submit-api/src/handler.test.ts`

**Interfaces:**
- Consumes: `parseSubmission`, `isSafeRedirect`, `MAX_BODY_BYTES` (Task 3); `enforcement` (Task 2).
- Produces:
  ```ts
  interface Deps {
    findForm(accessKey: string): Promise<null | { id: string; workspaceId: string; plan: PlanId; destinationVerified: boolean; disabled: boolean; redirectUrl: string|null; turnstileRequired: boolean }>;
    saveSubmission(s: { formId: string; workspaceId: string; fields: Record<string,string>; status: "received"|"spam"; ipHash: string }): Promise<{ id: string }>;
    incrementUsage(workspaceId: string, metric: "submissions"): Promise<void>;
    isDuplicate(formId: string, fieldsHash: string): Promise<boolean>;
    verifyTurnstile(token: string|null, ip: string): Promise<boolean>;
    rateLimit(key: string, limit: number, windowSec: number): Promise<boolean>; // true = allowed
    enqueue(msg: { submissionId: string; formId: string; notify: boolean }): Promise<void>;
    hashIp(ip: string): Promise<string>;
  }
  function handleSubmit(req: Request, deps: Deps): Promise<Response>;
  ```
  Behavior: `POST /submit` only (others 404/405); parse JSON or form-encoded; reject body over `MAX_BODY_BYTES` with 413; rate limit 10/min per IP (429); unknown/disabled key → identical 404 JSON; honeypot filled → save as `spam`, return success, no enqueue; Turnstile fail → 400; duplicate → success, not re-saved; save first, then `incrementUsage`, then `enqueue` (enqueue failure is swallowed and logged, response stays success); `notify` is `false` when destination unverified; response is JSON `{success:true}` or 303 to `redirectUrl` only for form-encoded requests with a safe redirect; CORS headers allow any origin on `/submit` (Origin is not auth).

- [ ] **Step 1:** Write failing tests with fake `Deps` covering: JSON success saves then enqueues in that order; form-encoded + safe redirect returns 303; `javascript:` redirect returns JSON; 11th request from one IP returns 429; unknown key and disabled form return byte-identical 404 bodies; honeypot returns 200, saves `status:"spam"`, `enqueue` not called; Turnstile fail returns 400 and nothing saved; oversized body returns 413; nested-object field returns 400; unverified destination enqueues with `notify:false`; `enqueue` throwing still returns 200; Free workspace at 250 submissions still saves and enqueues (never lose a lead); response bodies never contain `destination`.
- [ ] **Step 2:** Run `pnpm vitest run workers/submit-api`. Expected: FAIL.
- [ ] **Step 3:** Implement `handleSubmit` in `handler.ts` as an ordered pipeline (method → size → rate limit → parse → form lookup → honeypot → turnstile → duplicate → save → usage → enqueue → respond). `index.ts` builds real `Deps` (Supabase REST with service key, Turnstile siteverify, Cloudflare rate limit binding, `crypto.subtle` SHA-256 for `hashIp`).
- [ ] **Step 4:** Run `pnpm vitest run workers/submit-api && pnpm typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(submit-api): /submit worker with spam checks and queue handoff`.

---

### Task 6: Local end-to-end smoke

**Files:**
- Create: `workers/submit-api/test/e2e.smoke.md` (manual steps), `README.md` (setup and commands)

- [ ] **Step 1:** Run `supabase start`, seed one workspace and form via SQL, run `wrangler dev` in `workers/submit-api`.
- [ ] **Step 2:** `curl -X POST localhost:8787/submit -H 'content-type: application/json' -d '{"access_key":"<key>","name":"Jordan","email":"p@x.com","message":"Need a quote"}'`. Expected: `{"success":true}` and one `submissions` row with `status='received'`.
- [ ] **Step 3:** Repeat with `botcheck=1`. Expected: 200, row with `status='spam'`.
- [ ] **Step 4:** Commit `docs: local smoke test and README`.

---

## Self-review

- Spec coverage: section 11 steps 1-4 map to Tasks 1, 4, 5, 2 (+3 supporting). Section 5 abuse controls covered in Task 5 except per-key limits, disposable-email detection and per-account quotas, which are deferred (Phase 1 follow-up).
- Types consistent: `PlanId`, `Metric`, `Deps`, `parseSubmission` names match between tasks.
- Out of scope: dashboard, auth UI, email sending, queue consumer logic, scoring, billing.
