-- A tiny flag for "our email provider's sending limit was hit", so the dashboard can tell people why alerts are delayed.
-- Written by the submit API and the dashboard when a send is refused for quota; read by the dashboard layout.
create table service_status (
  key text primary key,
  active_until timestamptz not null,
  detail text,
  updated_at timestamptz not null default now()
);
grant select on service_status to app_user;
grant select, insert, update on service_status to worker;
