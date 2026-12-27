-- Futtasd egyszer a Supabase SQL Editorban.
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text not null,
  status text not null default 'new' check (status in ('new','review','accepted','rejected')),
  discord text not null,
  data jsonb not null,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.rate_events (key text not null, at timestamptz not null default now());
create index if not exists rate_events_key on public.rate_events (key, at);

-- RLS szabály nélkül: a nyilvános (anon) kulccsal semmi nem olvasható és nem írható.
alter table public.applications enable row level security;
alter table public.rate_events enable row level security;
revoke all on public.applications, public.rate_events from anon, authenticated;
grant all on public.applications, public.rate_events to service_role;

-- Atomikus kéréskorlát: hamisat ad, ha a kulcs túllépte a keretet.
create or replace function public.allow_event(p_key text, p_max int, p_window int)
returns boolean language plpgsql security invoker set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext(p_key));
  delete from rate_events where at < now() - interval '1 day';
  if (select count(*) from rate_events where key = p_key and at > now() - make_interval(secs => p_window)) >= p_max then
    return false;
  end if;
  insert into rate_events (key) values (p_key);
  return true;
end $$;
revoke all on function public.allow_event(text, int, int) from public, anon, authenticated;
grant execute on function public.allow_event(text, int, int) to service_role;
