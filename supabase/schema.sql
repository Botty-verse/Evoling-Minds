create table if not exists public.game_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_saves enable row level security;

create policy "Players can read their own save"
  on public.game_saves for select
  using (auth.uid() = user_id);

create policy "Players can create their own save"
  on public.game_saves for insert
  with check (auth.uid() = user_id);

create policy "Players can update their own save"
  on public.game_saves for update
  using (auth.uid() = user_id);
