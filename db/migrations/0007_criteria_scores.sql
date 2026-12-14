-- Free workspaces can use their own scoring rules on a few leads a month. This counts the leads that used them.
alter table usage_counters add column criteria_scores integer not null default 0;
