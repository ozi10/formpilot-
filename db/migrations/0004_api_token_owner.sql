-- API tokens act as the member who created them, so row level security applies exactly as in the dashboard.
alter table api_keys add column if not exists user_id text references "user"(id) on delete cascade;
alter table api_keys add column if not exists last_used_at timestamptz;
grant update (last_used_at, revoked_at) on api_keys to app_user;
