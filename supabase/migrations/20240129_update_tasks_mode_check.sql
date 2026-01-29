alter table public.tasks drop constraint if exists tasks_mode_check;
alter table public.tasks add constraint tasks_mode_check check (mode in ('normal', 'rush', 'objectives', 'rivals'));
