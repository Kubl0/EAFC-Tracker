-- Create the table
create table if not exists user_progress (
  user_id text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security)
alter table user_progress enable row level security;

-- Create a policy that allows anyone to read/insert/update rows
-- (For a real app, you would use Supabase Auth and restrict based on auth.uid())
create policy "Enable public access"
on user_progress
for all
using (true)
with check (true);
