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
