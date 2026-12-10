-- Early-access signups from the marketing site. Written by the submit-api Worker only.
create table if not exists waitlist (
  id         uuid primary key default gen_random_uuid(),
  email      text not null check (email = lower(email) and length(email) <= 254),
  plan       text check (plan in ('free', 'pro', 'business')),
  created_at timestamptz not null default now(),
  unique (email)
);

-- Deny by default. Task 4 creates the restricted Worker role and grants it INSERT on this table only.
alter table waitlist enable row level security;
