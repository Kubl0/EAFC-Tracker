create table if not exists public.tasks (
  id uuid not null default gen_random_uuid(),
  user_id text not null,
  description text not null,
  target integer not null default 10,
  auto_increment boolean default false,
  mode text not null check (mode in ('normal', 'rush', 'objectives', 'rivals')),
  color text,
  total_completed integer default 0,
  match_completed integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint tasks_pkey primary key (id)
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);

alter table public.tasks enable row level security;

-- Policy to allow anyone to read/write for now (simulating the current open access for client-generated IDs)
create policy "Enable all access"
on public.tasks
for all
using (true)
with check (true);
