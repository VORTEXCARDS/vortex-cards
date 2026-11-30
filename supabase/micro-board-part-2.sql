create or replace function public.micro_board_moderate_listing(
  p_listing_id uuid,
  p_status text,
  p_reason text default null
) returns boolean
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if not public.is_micro_board_staff() then raise exception 'Недостаточно прав'; end if;
  if p_status not in ('active','hidden') then raise exception 'Недопустимый статус'; end if;
  update public.micro_board_listings
    set status=p_status, moderation_reason=nullif(trim(coalesce(p_reason,'')), ''),
        moderated_by=auth.uid(), moderated_at=now(), updated_at=now()
  where id=p_listing_id and status in ('active','hidden');
  if not found then raise exception 'Объявление не найдено'; end if;
  update public.micro_board_reports
    set status='resolved',resolved_at=now(),resolved_by=auth.uid()
  where listing_id=p_listing_id and status='open';
  insert into public.micro_board_audit_log(actor_id,action,listing_id,details)
  values(auth.uid(),'listing_moderated',p_listing_id,jsonb_build_object('status',p_status,'reason',p_reason));
  return true;
end;
$$;

create or replace function public.micro_board_staff_reports()
returns table(
  report_id uuid, listing_id uuid, user_id uuid, username text, reason text,
  asset_code text, target_asset_code text, created_at timestamptz
)
language plpgsql stable security definer
set search_path = public, auth
as $$
begin
  if not public.is_micro_board_staff() then raise exception 'Недостаточно прав'; end if;
  return query
    select r.id,l.id,l.user_id,l.username,r.reason,l.asset_code,l.target_asset_code,r.created_at
    from public.micro_board_reports r
    join public.micro_board_listings l on l.id=r.listing_id
    where r.status='open'
    order by r.created_at asc
    limit 200;
end;
$$;

create or replace function public.admin_set_micro_board_moderator(p_user_id uuid,p_enabled boolean)
returns boolean
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'Только администратор может назначать модераторов'; end if;
  if p_user_id is null or p_user_id=auth.uid() then raise exception 'Некорректный пользователь'; end if;
  if p_enabled then
    insert into public.micro_board_moderators(user_id,granted_by)
    values(p_user_id,auth.uid())
    on conflict(user_id) do update set granted_by=excluded.granted_by,granted_at=now();
  else
    delete from public.micro_board_moderators where user_id=p_user_id;
  end if;
  insert into public.micro_board_audit_log(actor_id,action,target_user_id,details)
  values(auth.uid(),case when p_enabled then 'moderator_granted' else 'moderator_revoked' end,p_user_id,'{}'::jsonb);
  return true;
end;
$$;

create or replace function public.admin_list_micro_board_moderators()
returns table(user_id uuid,username text,granted_at timestamptz)
language plpgsql stable security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'Недостаточно прав'; end if;
  return query
    select m.user_id,coalesce(p.username,'VORTEX user'),m.granted_at
    from public.micro_board_moderators m
    left join public.user_profiles p on p.user_id=m.user_id
    order by m.granted_at desc;
end;
$$;

revoke all on function public.is_micro_board_moderator() from public;
revoke all on function public.is_micro_board_staff() from public;
revoke all on function public.micro_board_create_listing(text,text,text,numeric,text,text) from public;
revoke all on function public.micro_board_close_own_listing(uuid) from public;
revoke all on function public.micro_board_report_listing(uuid,text) from public;
revoke all on function public.micro_board_moderate_listing(uuid,text,text) from public;
revoke all on function public.micro_board_staff_reports() from public;
revoke all on function public.admin_set_micro_board_moderator(uuid,boolean) from public;
revoke all on function public.admin_list_micro_board_moderators() from public;

grant execute on function public.is_micro_board_moderator() to authenticated;
grant execute on function public.is_micro_board_staff() to authenticated;
grant execute on function public.micro_board_create_listing(text,text,text,numeric,text,text) to authenticated;
grant execute on function public.micro_board_close_own_listing(uuid) to authenticated;
grant execute on function public.micro_board_report_listing(uuid,text) to authenticated;
grant execute on function public.micro_board_moderate_listing(uuid,text,text) to authenticated;
grant execute on function public.micro_board_staff_reports() to authenticated;
grant execute on function public.admin_set_micro_board_moderator(uuid,boolean) to authenticated;
grant execute on function public.admin_list_micro_board_moderators() to authenticated;


-- PRIVATE SUPPORT INBOX
-- VORTEX UNIT · Private support conversations
-- Run after supabase/micro-board.sql.

create table if not exists public.micro_board_support_threads (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 subject text not null check(char_length(btrim(subject)) between 3 and 120),
 status text not null default 'open' check(status in ('open','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 last_message_at timestamptz not null default now()
);
create index if not exists micro_board_support_threads_user_idx
 on public.micro_board_support_threads(user_id,last_message_at desc);
create index if not exists micro_board_support_threads_status_idx
 on public.micro_board_support_threads(status,last_message_at desc);

create table if not exists public.micro_board_support_messages (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.micro_board_support_threads(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(btrim(body)) between 1 and 3000),
 created_at timestamptz not null default now()
);
create index if not exists micro_board_support_messages_thread_idx
 on public.micro_board_support_messages(thread_id,created_at asc);

alter table public.micro_board_support_threads enable row level security;
alter table public.micro_board_support_messages enable row level security;
revoke all on public.micro_board_support_threads from anon,authenticated;
revoke all on public.micro_board_support_messages from anon,authenticated;

create or replace function public.micro_board_support_create_thread(p_subject text,p_body text)
returns uuid
language plpgsql security definer
set search_path=public,auth
as $$
declare v_thread uuid;
begin
 if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
 if char_length(trim(coalesce(p_subject,''))) not between 3 and 120 then raise exception 'Тема должна содержать от 3 до 120 символов'; end if;
 if char_length(trim(coalesce(p_body,''))) not between 3 and 3000 then raise exception 'Сообщение должно содержать от 3 до 3000 символов'; end if;
 insert into public.micro_board_support_threads(user_id,subject)
 values(auth.uid(),trim(p_subject)) returning id into v_thread;
 insert into public.micro_board_support_messages(thread_id,sender_id,body)
 values(v_thread,auth.uid(),trim(p_body));
 insert into public.micro_board_audit_log(actor_id,action,details)
 values(auth.uid(),'support_thread_created',jsonb_build_object('thread_id',v_thread));
 return v_thread;
end;
$$;

create or replace function public.micro_board_support_send_message(p_thread_id uuid,p_body text)
returns uuid
language plpgsql security definer
set search_path=public,auth
as $$
declare v_user uuid; v_status text; v_id uuid;
begin
 if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
 if char_length(trim(coalesce(p_body,''))) not between 1 and 3000 then raise exception 'Сообщение должно содержать от 1 до 3000 символов'; end if;
 select user_id,status into v_user,v_status
 from public.micro_board_support_threads where id=p_thread_id for update;
 if not found then raise exception 'Обращение не найдено'; end if;
 if v_user<>auth.uid() and not public.is_micro_board_staff() then raise exception 'Нет доступа к этому обращению'; end if;
 if v_status<>'open' then raise exception 'Обращение закрыто'; end if;
 insert into public.micro_board_support_messages(thread_id,sender_id,body)
 values(p_thread_id,auth.uid(),trim(p_body)) returning id into v_id;
 update public.micro_board_support_threads set updated_at=now(),last_message_at=now() where id=p_thread_id;
 insert into public.micro_board_audit_log(actor_id,action,details)
 values(auth.uid(),'support_message_sent',jsonb_build_object('thread_id',p_thread_id));
 return v_id;
end;
$$;

create or replace function public.micro_board_support_list_my_threads()
returns table(id uuid,subject text,status text,created_at timestamptz,updated_at timestamptz,last_message_at timestamptz,username text)
language plpgsql stable security definer
set search_path=public,auth
as $$
begin
 if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
 return query
 select t.id,t.subject,t.status,t.created_at,t.updated_at,t.last_message_at,
        coalesce(p.username,'VORTEX user')
 from public.micro_board_support_threads t
 left join public.user_profiles p on p.user_id=t.user_id
 where t.user_id=auth.uid()
 order by t.last_message_at desc limit 100;
end;
$$;

create or replace function public.micro_board_support_list_threads()
returns table(id uuid,subject text,status text,created_at timestamptz,updated_at timestamptz,last_message_at timestamptz,user_id uuid,username text)
language plpgsql stable security definer
set search_path=public,auth
as $$
begin
 if not public.is_micro_board_staff() then raise exception 'Недостаточно прав'; end if;
 return query
 select t.id,t.subject,t.status,t.created_at,t.updated_at,t.last_message_at,t.user_id,
        coalesce(p.username,'VORTEX user')
 from public.micro_board_support_threads t
 left join public.user_profiles p on p.user_id=t.user_id
 order by case when t.status='open' then 0 else 1 end,t.last_message_at desc
 limit 300;
end;
$$;

create or replace function public.micro_board_support_list_messages(p_thread_id uuid)
returns table(id uuid,thread_id uuid,sender_id uuid,sender_name text,body text,created_at timestamptz)
language plpgsql stable security definer
set search_path=public,auth
as $$
declare v_owner uuid;
begin
 if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
 select user_id into v_owner from public.micro_board_support_threads where id=p_thread_id;
 if not found then raise exception 'Обращение не найдено'; end if;
 if v_owner<>auth.uid() and not public.is_micro_board_staff() then raise exception 'Нет доступа к переписке'; end if;
 return query
 select m.id,m.thread_id,m.sender_id,
        case when m.sender_id=v_owner then coalesce(p.username,'Пользователь') else 'VORTEX Support' end,
        m.body,m.created_at
 from public.micro_board_support_messages m
 left join public.user_profiles p on p.user_id=m.sender_id
 where m.thread_id=p_thread_id
 order by m.created_at asc limit 500;
end;
$$;

create or replace function public.micro_board_support_set_status(p_thread_id uuid,p_status text)
returns boolean
language plpgsql security definer
set search_path=public,auth
as $$
begin
 if not public.is_micro_board_staff() then raise exception 'Недостаточно прав'; end if;
 if p_status not in ('open','closed') then raise exception 'Недопустимый статус'; end if;
 update public.micro_board_support_threads set status=p_status,updated_at=now() where id=p_thread_id;
 if not found then raise exception 'Обращение не найдено'; end if;
 insert into public.micro_board_audit_log(actor_id,action,details)
 values(auth.uid(),'support_status_changed',jsonb_build_object('thread_id',p_thread_id,'status',p_status));
 return true;
end;
$$;

revoke all on function public.micro_board_support_create_thread(text,text) from public;
revoke all on function public.micro_board_support_send_message(uuid,text) from public;
revoke all on function public.micro_board_support_list_my_threads() from public;
revoke all on function public.micro_board_support_list_threads() from public;
revoke all on function public.micro_board_support_list_messages(uuid) from public;
revoke all on function public.micro_board_support_set_status(uuid,text) from public;
grant execute on function public.micro_board_support_create_thread(text,text) to authenticated;
grant execute on function public.micro_board_support_send_message(uuid,text) to authenticated;
grant execute on function public.micro_board_support_list_my_threads() to authenticated;
grant execute on function public.micro_board_support_list_threads() to authenticated;
grant execute on function public.micro_board_support_list_messages(uuid) to authenticated;
grant execute on function public.micro_board_support_set_status(uuid,text) to authenticated;
