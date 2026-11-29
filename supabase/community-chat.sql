-- VORTEX UNIT · Community chat
-- Run once in Supabase SQL Editor. Realtime messages are available to authenticated users only.

create table if not exists public.community_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.community_chat_messages add column if not exists is_admin boolean not null default false;
alter table public.community_chat_messages add column if not exists pinned boolean not null default false;

create index if not exists community_chat_messages_created_idx
  on public.community_chat_messages(created_at desc);

alter table public.community_chat_messages enable row level security;

drop policy if exists "Authenticated users read community chat" on public.community_chat_messages;
create policy "Authenticated users read community chat"
  on public.community_chat_messages for select to authenticated
  using (true);

drop policy if exists "Authenticated users send community chat" on public.community_chat_messages;
create policy "Authenticated users send community chat"
  on public.community_chat_messages for insert to authenticated
  with check (
    user_id = auth.uid()
    and char_length(btrim(body)) between 1 and 1000
  );

drop policy if exists "Users delete own recent community messages" on public.community_chat_messages;
create policy "Users delete own recent community messages"
  on public.community_chat_messages for delete to authenticated
  using (user_id = auth.uid() and created_at > now() - interval '5 minutes');

drop policy if exists "Admins moderate community chat" on public.community_chat_messages;
create policy "Admins moderate community chat"
  on public.community_chat_messages for delete to authenticated
  using (public.is_admin());

revoke update on public.community_chat_messages from anon, authenticated;
grant select, insert, delete on public.community_chat_messages to authenticated;

drop policy if exists "Admins pin community chat messages" on public.community_chat_messages;
create policy "Admins pin community chat messages"
  on public.community_chat_messages for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
grant update (pinned) on public.community_chat_messages to authenticated;

create table if not exists public.community_chat_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.community_chat_messages(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 3 and 300),
  created_at timestamptz not null default now(),
  unique(message_id, reporter_id)
);

alter table public.community_chat_reports enable row level security;

drop policy if exists "Users report community messages" on public.community_chat_reports;
create policy "Users report community messages"
  on public.community_chat_reports for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "Admins read community chat reports" on public.community_chat_reports;
create policy "Admins read community chat reports"
  on public.community_chat_reports for select to authenticated
  using (public.is_admin());

grant insert on public.community_chat_reports to authenticated;
grant select on public.community_chat_reports to authenticated;

drop policy if exists "Admins resolve community chat reports" on public.community_chat_reports;
create policy "Admins resolve community chat reports"
  on public.community_chat_reports for delete to authenticated
  using (public.is_admin());
grant delete on public.community_chat_reports to authenticated;

-- Add the messages table to Supabase Realtime publication if it is not already present.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'community_chat_messages'
  ) then
    alter publication supabase_realtime add table public.community_chat_messages;
  end if;
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'community_chat_reports'
  ) then
    alter publication supabase_realtime add table public.community_chat_reports;
  end if;
exception when undefined_object then
  raise notice 'Publication supabase_realtime is not available; enable Realtime for community_chat_messages in Supabase Dashboard.';
end $$;


-- Mark administrator messages server-side; clients cannot impersonate the team badge.
create or replace function public.community_chat_mark_admin()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  new.is_admin := coalesce(public.is_admin(), false);
  return new;
end;
$$;

drop trigger if exists community_chat_mark_admin_before_insert on public.community_chat_messages;
create trigger community_chat_mark_admin_before_insert
before insert on public.community_chat_messages
for each row execute function public.community_chat_mark_admin();

-- Announcements, restrictions and moderation audit.
create table if not exists public.community_chat_announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(btrim(title)) between 1 and 100),
 body text not null check (char_length(btrim(body)) between 1 and 1000),
 created_by uuid not null references auth.users(id),
 active boolean not null default true,
 pinned boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.community_chat_announcements enable row level security;
drop policy if exists "Authenticated users read active community announcements" on public.community_chat_announcements;
create policy "Authenticated users read active community announcements" on public.community_chat_announcements for select to authenticated using (active or public.is_admin());
drop policy if exists "Admins create community announcements" on public.community_chat_announcements;
create policy "Admins create community announcements" on public.community_chat_announcements for insert to authenticated with check (public.is_admin() and created_by = auth.uid());
drop policy if exists "Admins update community announcements" on public.community_chat_announcements;
create policy "Admins update community announcements" on public.community_chat_announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update on public.community_chat_announcements to authenticated;

create table if not exists public.community_chat_moderation (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null unique references auth.users(id) on delete cascade,
 muted_until timestamptz,
 banned_until timestamptz,
 reason text not null check (char_length(btrim(reason)) between 1 and 500),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 check (muted_until is null or banned_until is null)
);
alter table public.community_chat_moderation enable row level security;
drop policy if exists "Admins manage community chat restrictions" on public.community_chat_moderation;
create policy "Admins manage community chat restrictions" on public.community_chat_moderation for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.community_chat_moderation to authenticated;

create table if not exists public.community_chat_moderation_log (
 id uuid primary key default gen_random_uuid(),
 action text not null,
 target_user_id uuid references auth.users(id) on delete set null,
 actor_id uuid references auth.users(id) on delete set null,
 details text,
 created_at timestamptz not null default now()
);
alter table public.community_chat_moderation_log enable row level security;
drop policy if exists "Admins read moderation log" on public.community_chat_moderation_log;
create policy "Admins read moderation log" on public.community_chat_moderation_log for select to authenticated using (public.is_admin());
drop policy if exists "Admins write moderation log" on public.community_chat_moderation_log;
create policy "Admins write moderation log" on public.community_chat_moderation_log for insert to authenticated with check (public.is_admin() and actor_id = auth.uid());
grant select, insert on public.community_chat_moderation_log to authenticated;

create or replace function public.community_chat_can_send()
returns boolean language sql stable security definer set search_path = public, auth
as $$
 select not exists (
  select 1 from public.community_chat_moderation m
  where m.user_id = auth.uid()
   and ((m.muted_until is not null and m.muted_until > now()) or (m.banned_until is not null and m.banned_until > now()))
 );
$$;
revoke all on function public.community_chat_can_send() from public;
grant execute on function public.community_chat_can_send() to authenticated;

drop policy if exists "Authenticated users send community chat" on public.community_chat_messages;
create policy "Authenticated users send community chat" on public.community_chat_messages for insert to authenticated
with check (user_id = auth.uid() and char_length(btrim(body)) between 1 and 1000 and public.community_chat_can_send());

drop policy if exists "Users delete own recent community messages" on public.community_chat_messages;
drop policy if exists "Admins moderate community chat" on public.community_chat_messages;
create policy "Users delete own recent community messages" on public.community_chat_messages for delete to authenticated
using (user_id = auth.uid() and created_at > now() - interval '5 minutes');
create policy "Admins moderate community chat" on public.community_chat_messages for delete to authenticated
using (public.is_admin());

-- Audit administrator message removals and announcement lifecycle changes.
create or replace function public.community_chat_audit_message_delete()
returns trigger language plpgsql security definer set search_path = public, auth
as $$
begin
  insert into public.community_chat_moderation_log(action,target_user_id,actor_id,details)
  values ('message_deleted', old.user_id, auth.uid(), left(old.body, 300));
  return old;
end;
$$;
drop trigger if exists community_chat_audit_message_delete on public.community_chat_messages;
create trigger community_chat_audit_message_delete before delete on public.community_chat_messages
for each row execute function public.community_chat_audit_message_delete();

create or replace function public.community_chat_audit_announcement()
returns trigger language plpgsql security definer set search_path = public, auth
as $$
begin
  insert into public.community_chat_moderation_log(action,target_user_id,actor_id,details)
  values (case when tg_op = 'INSERT' then 'announcement_published' else 'announcement_updated' end, null, auth.uid(), left(coalesce(new.title, old.title), 300));
  return coalesce(new, old);
end;
$$;
drop trigger if exists community_chat_audit_announcement on public.community_chat_announcements;
create trigger community_chat_audit_announcement after insert or update on public.community_chat_announcements
for each row execute function public.community_chat_audit_announcement();

-- Announcements are also refreshed live for all signed-in members.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'community_chat_announcements'
  ) then
    alter publication supabase_realtime add table public.community_chat_announcements;
  end if;
exception when undefined_object then
  raise notice 'Publication supabase_realtime is not available; enable Realtime for community_chat_announcements in Supabase Dashboard.';
end $$;
