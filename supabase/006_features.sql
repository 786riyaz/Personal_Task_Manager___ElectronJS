-- Notes, priority, tags and completion history. Run once, after 005_regular_tasks.sql.
-- Safe to run again. Only adds columns; existing data is not changed or removed.
alter table public.tasks
  add column if not exists notes      text,
  add column if not exists priority   text,
  add column if not exists tags       text[],
  add column if not exists done_dates date[];  -- days a repeating task was completed

alter table public.tasks drop constraint if exists tasks_priority_check;
alter table public.tasks add constraint tasks_priority_check check (priority in ('high', 'medium', 'low'));

-- fill history from the completed copies the app has already saved
update public.tasks t set done_dates = h.days
from (
  select r.id, array_agg(distinct to_date(right(c.id::text, 8), 'YYYYMMDD')) as days
  from public.tasks r
  join public.tasks c on c.user_id = r.user_id and c.id <> r.id
    and left(c.id::text, 28) = left(r.id::text, 28)
    and right(c.id::text, 8) ~ '^20[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])$'
  where r.repeat_rule is not null and c.repeat_rule is null and c.is_completed
  group by r.id
) h
where t.id = h.id and t.done_dates is null;

notify pgrst, 'reload schema';
