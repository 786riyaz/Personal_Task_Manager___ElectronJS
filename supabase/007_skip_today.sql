-- "Skip today" for repeating tasks. Adds one column; existing data is not changed. Safe to run again.
alter table public.tasks add column if not exists skip_dates date[];
notify pgrst, 'reload schema';
