-- Confirmation emails sent per workspace, so form creation cannot be used to flood someone's inbox.
-- Written and read only by the dashboard's owner connection; the restricted roles get no access.
create table mail_log (
  id bigserial primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  to_email text not null,
  kind text not null,
  at timestamptz not null default now()
);
create index mail_log_ws_idx on mail_log (workspace_id, at desc);
revoke all on mail_log from app_user, worker;
