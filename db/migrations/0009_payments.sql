-- Razorpay payments. One row per checkout order; a paid order buys 30 days of a plan.
-- Written and read only by the dashboard's owner connection; the restricted roles get no access.
create table payments (
  id bigserial primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id text not null,
  plan text not null check (plan in ('pro', 'business')),
  amount_paise integer not null check (amount_paise >= 100),
  currency text not null default 'INR',
  order_id text not null unique,
  payment_id text,
  status text not null default 'created' check (status in ('created', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index payments_ws_idx on payments (workspace_id, created_at desc);
revoke all on payments from app_user, worker;
-- When a paid plan ends. Null means no end date (plans set by hand). A daily job moves expired workspaces back to Free.
alter table workspaces add column plan_until timestamptz;

-- The daily job calls this to end plans that have run out. It can do nothing else: it only moves expired workspaces to Free,
-- so the restricted `worker` role can run it without being allowed to change plans in general.
create function expire_plans() returns integer language sql security definer set search_path = public as $$
  with u as (update workspaces set plan = 'free', plan_until = null where plan <> 'free' and plan_until is not null and plan_until < now() returning 1)
  select count(*)::int from u
$$;
revoke all on function expire_plans() from public;
grant execute on function expire_plans() to worker;
