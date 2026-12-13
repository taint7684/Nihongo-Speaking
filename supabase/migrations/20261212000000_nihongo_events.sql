begin;
create table if not exists public.nihongo_events (
 profile_id uuid not null references auth.users(id) on delete cascade,
 id uuid not null,
 device_id uuid not null,
 ts bigint not null check(ts between 0 and 8640000000000000),
 type text not null check(type ~ '^[a-z][a-z0-9_]{0,63}$'),
 payload jsonb not null check(jsonb_typeof(payload)='object' and payload @> '{"v":1}'::jsonb),
 seq bigint not null check(seq>0),
 primary key(profile_id,id),
 unique(profile_id,seq)
);
alter table public.nihongo_events enable row level security;
revoke all on public.nihongo_events from public, anon, authenticated;
grant select,insert(profile_id,id,device_id,ts,type,payload) on public.nihongo_events to authenticated;
drop policy if exists nihongo_read_own on public.nihongo_events;
create policy nihongo_read_own on public.nihongo_events for select to authenticated
using ((select auth.uid()) = profile_id);
drop policy if exists nihongo_append_own on public.nihongo_events;
create policy nihongo_append_own on public.nihongo_events for insert to authenticated
with check ((select auth.uid()) = profile_id);

-- Serialize writers per account. A sequence allocated before commit can skip late commits.
create or replace function public.nihongo_assign_seq()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
 if auth.uid() is distinct from new.profile_id then
   raise insufficient_privilege;
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.profile_id::text, 0));
 select coalesce(max(e.seq),0)+1 into new.seq
 from public.nihongo_events e where e.profile_id = new.profile_id;
 return new;
end $$;
revoke all on function public.nihongo_assign_seq() from public, anon, authenticated;
drop trigger if exists nihongo_assign_seq on public.nihongo_events;
create trigger nihongo_assign_seq before insert on public.nihongo_events
for each row execute function public.nihongo_assign_seq();
commit;
