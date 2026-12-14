-- Counts lead emails sent to the owner each month, so the Free plan can have a cap.
alter table usage_counters add column lead_emails integer not null default 0;
