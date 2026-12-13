create table if not exists public.nihongo_budget (
 actor text not null, day_utc date not null, minute_utc bigint not null,
 daily integer not null, burst integer not null, primary key(actor,day_utc)
);
alter table public.nihongo_budget enable row level security;
revoke all on public.nihongo_budget from public, anon, authenticated;
create or replace function public.reserve_nihongo(owner_id uuid, network_hash text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
 d date := (now() at time zone 'utc')::date;
 m bigint := floor(extract(epoch from now())/60);
 k text;
begin
 foreach k in array array['user:'||owner_id::text,'ip:'||network_hash] loop
 insert into public.nihongo_budget as b values(k,d,m,1,1)
 on conflict(actor,day_utc) do update set daily=b.daily+1,
 burst=case when b.minute_utc=m then b.burst+1 else 1 end,minute_utc=m
 where b.daily<50 and (b.minute_utc<>m or b.burst<6);
 if not found then raise exception 'quota exceeded' using errcode='P0001'; end if;
 end loop;
 return true;
exception when raise_exception then return false;
end $$;
revoke all on function public.reserve_nihongo(uuid,text) from public, anon, authenticated;
grant execute on function public.reserve_nihongo(uuid,text) to service_role;
