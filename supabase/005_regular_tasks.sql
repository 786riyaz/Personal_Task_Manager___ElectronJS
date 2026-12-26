-- Regular tasks: selected weekdays / month dates and repeating reminders. Run once.
alter table public.tasks
  add column if not exists repeat_days smallint[],  -- weekly: 0=Sun..6=Sat, monthly: 1..31
  add column if not exists remind_days smallint[],  -- empty = same as repeat_days
  add column if not exists remind_time time;
