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
