create table public.study_sync_records (
  user_id uuid not null references auth.users (id) on delete cascade,
  device_id text not null check (char_length(device_id) between 1 and 128),
  record_type text not null check (record_type in ('session', 'lesson')),
  record_id text not null check (char_length(record_id) between 1 and 128),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id, record_type, record_id)
);

alter table public.study_sync_records enable row level security;

create policy "Users can read their own study sync records"
  on public.study_sync_records for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own study sync records"
  on public.study_sync_records for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own study sync records"
  on public.study_sync_records for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.study_sync_records to authenticated;

create function public.set_study_sync_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_study_sync_updated_at
  before update on public.study_sync_records
  for each row execute function public.set_study_sync_updated_at();
