-- Fixed-window counters for the public submit endpoint. Only the restricted worker role touches this table.
create table if not exists rate_limits (
  key text not null,
  window_start bigint not null,
  count integer not null default 0,
  primary key (key, window_start)
);
alter table rate_limits enable row level security;
alter table rate_limits force row level security;
create policy w_rate_all on rate_limits for all to worker using (true) with check (true);
grant select, insert, update, delete on rate_limits to worker;
