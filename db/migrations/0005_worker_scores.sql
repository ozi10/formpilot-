-- The submit API writes the AI score back onto the submission it just saved. Nothing else on the row can change.
create policy w_sub_update on submissions for update to worker using (true) with check (true);
grant update (label, score, reason, confidence, status) on submissions to worker;
