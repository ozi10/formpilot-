-- Core schema, roles and row level security.
--
-- Identity source: every policy reads the current user through public.auth_user_id().
-- Today it reads a per-transaction setting (app.user_id) that the dashboard sets after
-- verifying the Better Auth session. To move to Neon RLS with JWTs, redefine that one
-- function to return auth.user_id() and nothing else changes.

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'app_user') then create role app_user nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'worker')   then create role worker nologin;   end if;
end $$;

-- The owner switches into these roles per request (SET LOCAL ROLE). Postgres 16+ does not let a
-- non-superuser owner (Neon's neondb_owner) do that unless it is granted membership explicitly.
grant app_user to current_user;
grant worker to current_user;

create or replace function public.auth_user_id() returns text
language sql stable as $$ select nullif(current_setting('app.user_id', true), '') $$;

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  created_at timestamptz not null default now()
);

create table members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id text not null references "user"(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin', 'member')),
  primary key (workspace_id, user_id)
);
create index members_user_idx on members (user_id);

-- security definer so policies on `members` itself cannot recurse
create or replace function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where workspace_id = ws and user_id = public.auth_user_id())
$$;

create table forms (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  access_key text not null unique check (access_key ~ '^[A-Za-z0-9_-]{16,64}$'),
  name text not null check (length(name) between 1 and 120),
  destination_email text not null check (length(destination_email) <= 254),
  destination_verified boolean not null default false,
  criteria text not null default '' check (length(criteria) <= 2000),
  redirect_url text check (redirect_url is null or redirect_url ~ '^https://'),
  settings jsonb not null default '{}',
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, workspace_id)
);
create index forms_workspace_idx on forms (workspace_id, created_at desc);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null,
  workspace_id uuid not null,
  fields jsonb not null,
  fields_hash text not null,
  label text check (label in ('spam', 'warm', 'cold')),
  score integer check (score between 0 and 100),
  reason text,
  confidence real,
  status text not null default 'received' check (status in ('received', 'spam', 'needs_review', 'scored')),
  ip_hash text,
  created_at timestamptz not null default now(),
  foreign key (form_id, workspace_id) references forms (id, workspace_id) on delete cascade
);
create index submissions_form_idx on submissions (form_id, created_at desc);
create index submissions_dup_idx on submissions (form_id, fields_hash, created_at desc);
create index submissions_workspace_idx on submissions (workspace_id, created_at desc);

create table usage_counters (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  month date not null,
  submissions integer not null default 0,
  ai_scores integer not null default 0,
  whatsapp integer not null default 0,
  primary key (workspace_id, month)
);

-- Only a hash is stored. The plaintext key is shown once at creation.
create table api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table audit_logs (
  id bigserial primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  actor text,
  action text not null,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table label_corrections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  submission_id uuid not null references submissions(id) on delete cascade,
  old_label text,
  new_label text not null check (new_label in ('spam', 'warm', 'cold')),
  corrected_by text,
  created_at timestamptz not null default now()
);

create table suppressions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  email text not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (workspace_id, email)
);

-- ---------- row level security ----------
alter table workspaces        enable row level security;
alter table members           enable row level security;
alter table forms             enable row level security;
alter table submissions       enable row level security;
alter table usage_counters    enable row level security;
alter table api_keys          enable row level security;
alter table audit_logs        enable row level security;
alter table label_corrections enable row level security;
alter table suppressions      enable row level security;

-- dashboard (app_user): everything is scoped to workspaces the signed-in user belongs to
create policy ws_select  on workspaces for select to app_user using (is_member(id));
create policy ws_update  on workspaces for update to app_user using (is_member(id)) with check (is_member(id));
create policy mem_select on members    for select to app_user using (is_member(workspace_id));

create policy forms_all on forms for all to app_user using (is_member(workspace_id)) with check (is_member(workspace_id));

create policy sub_select on submissions for select to app_user using (is_member(workspace_id));
create policy sub_update on submissions for update to app_user using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy sub_delete on submissions for delete to app_user using (is_member(workspace_id));

create policy usage_select on usage_counters for select to app_user using (is_member(workspace_id));
create policy keys_all     on api_keys       for all    to app_user using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy audit_select on audit_logs    for select to app_user using (is_member(workspace_id));
create policy audit_insert on audit_logs    for insert to app_user with check (is_member(workspace_id));
create policy corr_all     on label_corrections for all to app_user using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy supp_all     on suppressions   for all    to app_user using (is_member(workspace_id)) with check (is_member(workspace_id));

-- submit Worker: may look up forms and write submissions, nothing else
create policy w_forms_select on forms          for select to worker using (true);
create policy w_ws_select    on workspaces     for select to worker using (true);
create policy w_sub_insert   on submissions    for insert to worker with check (true);
create policy w_sub_select   on submissions    for select to worker using (true);
create policy w_usage_insert on usage_counters for insert to worker with check (true);
create policy w_usage_update on usage_counters for update to worker using (true) with check (true);
create policy w_usage_select on usage_counters for select to worker using (true);

create policy w_wait_insert on waitlist for insert to worker with check (true);

-- ---------- grants (least privilege) ----------
grant usage on schema public to app_user, worker;
grant execute on function public.auth_user_id() to app_user, worker;
grant execute on function public.is_member(uuid) to app_user;

grant select on workspaces, members, usage_counters, audit_logs to app_user;
grant update (name) on workspaces to app_user;
grant select, insert, update, delete on forms, api_keys, label_corrections, suppressions to app_user;
grant select, update, delete on submissions to app_user;
grant insert on audit_logs to app_user;
grant usage on sequence audit_logs_id_seq to app_user;

grant select on forms, workspaces to worker;
grant select, insert on submissions to worker;
grant select, insert, update on usage_counters to worker;
-- Insert only. The Worker treats a duplicate-key error (23505) as success instead of using ON CONFLICT,
-- which would require read access.
grant insert on waitlist to worker;
