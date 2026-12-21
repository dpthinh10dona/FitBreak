-- Run in Supabase SQL Editor as the project owner before deploying the API.
begin;
create schema if not exists fitbreak_private;
revoke all on schema fitbreak_private from public, anon, authenticated;
create table if not exists fitbreak_private.handles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9_]{3,24}$'
    and handle not in ('admin','support','system','vitalab','moderator','vitalia'))
);
alter table fitbreak_private.handles enable row level security;
revoke all on fitbreak_private.handles from public, anon, authenticated;

create or replace function public.fitbreak_login_email(p_handle text)
returns text language sql stable security definer set search_path = '' as $$
  select u.email::text from auth.users u join fitbreak_private.handles h on h.user_id=u.id
  where h.handle=lower(p_handle) and u.email_confirmed_at is not null
$$;

-- Only authenticated, verified owners can claim a handle through FastAPI.
-- Never bind a handle to the ID returned by an unconfirmed/duplicate signup.
create or replace function public.fitbreak_claim_handle(p_user uuid,p_handle text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  insert into fitbreak_private.handles(user_id,handle)
    select id,lower(p_handle) from auth.users where id=p_user and email_confirmed_at is not null
    on conflict do nothing;
  return (select handle from fitbreak_private.handles where user_id=p_user);
end;
$$;

create or replace function public.fitbreak_session(p_user uuid,p_session uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('username', h.handle, 'recent', s.created_at > now()-interval '5 minutes',
    'mfa',exists(select 1 from auth.mfa_factors f where f.user_id=p_user and f.status='verified'))
  from auth.sessions s left join fitbreak_private.handles h on h.user_id=s.user_id
  where s.id=p_session and s.user_id=p_user and (s.not_after is null or s.not_after>now())
$$;

create or replace function public.fitbreak_devices(p_user uuid,p_session uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('current',id=p_session,'started',created_at,
    'last_seen',coalesce(refreshed_at,created_at)) order by created_at desc),'[]'::jsonb)
  from auth.sessions where user_id=p_user and (not_after is null or not_after>now())
$$;
revoke all on function public.fitbreak_login_email(text), public.fitbreak_claim_handle(uuid,text),
 public.fitbreak_session(uuid,uuid), public.fitbreak_devices(uuid,uuid) from public,anon,authenticated;
grant execute on function public.fitbreak_login_email(text), public.fitbreak_claim_handle(uuid,text),
 public.fitbreak_session(uuid,uuid), public.fitbreak_devices(uuid,uuid) to service_role;
commit;
