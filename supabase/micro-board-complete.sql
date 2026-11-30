-- VORTEX UNIT · COMPLETE MICRO BOARD DATABASE SETUP
-- Run this entire script once in Supabase SQL Editor.
-- Includes listings, server-validated minimum and automatic 5% difference,
-- moderator roles, reports, audit log, and private support conversations.

-- VORTEX UNIT · Micro Exchange public listings board
-- Run this complete migration in Supabase SQL Editor.
-- This board stores listings and moderation records only. It never holds or transfers assets.

create table if not exists public.micro_board_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_by uuid not null references auth.users(id),
  granted_at timestamptz not null default now()
);

create table if not exists public.micro_board_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null default 'VORTEX user',
  direction text not null check (direction in ('sell','buy')),
  asset_code text not null check (asset_code in ('USDT','USDC','BTC','ETH','TON','TRX','BNB','SOL','LTC','DOGE','XRP')),
  network text not null,
  amount numeric(30,12) not null check (amount > 0),
  target_asset_code text not null check (target_asset_code in ('USDT','USDC','BTC','ETH','TON','TRX','BNB','SOL','LTC','DOGE','XRP')),
  target_network text not null,
  target_amount numeric(30,12) not null check (target_amount > 0),
  usd_value numeric(20,8) not null check (usd_value >= 1),
  premium_percent numeric(5,2) not null default 5 check (premium_percent = 5),
  status text not null default 'active' check (status in ('active','hidden','closed')),
  moderation_reason text,
  moderated_by uuid references auth.users(id),
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (asset_code <> target_asset_code)
);

create index if not exists micro_board_listings_active_idx
  on public.micro_board_listings(status, created_at desc);
create index if not exists micro_board_listings_user_idx
  on public.micro_board_listings(user_id, created_at desc);

create table if not exists public.micro_board_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.micro_board_listings(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 3 and 500),
  status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id),
  unique(listing_id, reporter_id)
);

create table if not exists public.micro_board_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  listing_id uuid references public.micro_board_listings(id) on delete set null,
  target_user_id uuid references auth.users(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.micro_board_asset_rates (
 asset_code text primary key check(asset_code in ('USDT','USDC','BTC','ETH','TON','TRX','BNB','SOL','LTC','DOGE','XRP')),
 price_usd numeric(24,12) not null check(price_usd>0),
 source text not null default 'CoinGecko',
 updated_at timestamptz not null default now()
);
alter table public.micro_board_asset_rates enable row level security;
revoke all on public.micro_board_asset_rates from anon,authenticated;

alter table public.micro_board_moderators enable row level security;
alter table public.micro_board_listings enable row level security;
alter table public.micro_board_reports enable row level security;
alter table public.micro_board_audit_log enable row level security;

create or replace function public.is_micro_board_moderator()
returns boolean
language sql stable security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.micro_board_moderators m where m.user_id = auth.uid()
  );
$$;

create or replace function public.is_micro_board_staff()
returns boolean
language sql stable security definer
set search_path = public, auth
as $$
  select coalesce(public.is_admin(), false) or public.is_micro_board_moderator();
$$;

drop policy if exists "Micro board public active listings" on public.micro_board_listings;
create policy "Micro board public active listings"
  on public.micro_board_listings for select to anon, authenticated
  using (status = 'active' or user_id = auth.uid() or public.is_micro_board_staff());

drop policy if exists "Micro board staff read moderators" on public.micro_board_moderators;
create policy "Micro board staff read moderators"
  on public.micro_board_moderators for select to authenticated
  using (public.is_admin());

drop policy if exists "Micro board staff read reports" on public.micro_board_reports;
create policy "Micro board staff read reports"
  on public.micro_board_reports for select to authenticated
  using (public.is_micro_board_staff());

drop policy if exists "Micro board users create reports" on public.micro_board_reports;
create policy "Micro board users create reports"
  on public.micro_board_reports for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "Micro board admins read audit" on public.micro_board_audit_log;
create policy "Micro board admins read audit"
  on public.micro_board_audit_log for select to authenticated
  using (public.is_admin());

revoke all on public.micro_board_moderators from anon, authenticated;
revoke all on public.micro_board_listings from anon, authenticated;
revoke all on public.micro_board_reports from anon, authenticated;
revoke all on public.micro_board_audit_log from anon, authenticated;
grant select on public.micro_board_listings to anon, authenticated;
grant select, insert on public.micro_board_reports to authenticated;
grant select on public.micro_board_moderators, public.micro_board_audit_log to authenticated;

create or replace function public.micro_board_create_listing(
  p_direction text,
  p_asset_code text,
  p_network text,
  p_amount numeric,
  p_target_asset_code text,
  p_target_network text
) returns uuid
language plpgsql security definer
set search_path = public, auth
as $$
declare
  v_username text;
  v_id uuid;
  v_asset_price numeric;
  v_target_price numeric;
  v_usd_value numeric;
  v_target_amount numeric;
begin
  if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
  if p_direction not in ('sell','buy') then raise exception 'Некорректный тип объявления'; end if;
  if p_asset_code not in ('USDT','USDC','BTC','ETH','TON','TRX','BNB','SOL','LTC','DOGE','XRP')
     or p_target_asset_code not in ('USDT','USDC','BTC','ETH','TON','TRX','BNB','SOL','LTC','DOGE','XRP') then
    raise exception 'Неподдерживаемая криптовалюта';
  end if;
  if p_asset_code = p_target_asset_code then raise exception 'Выберите две разные криптовалюты'; end if;
  if not (
    (p_asset_code='USDT' and p_network in ('TRC20','ERC20','BEP20','TON','Solana')) or
    (p_asset_code='USDC' and p_network in ('ERC20','BEP20','Solana','Polygon','Arbitrum')) or
    (p_asset_code='BTC' and p_network='Bitcoin') or
    (p_asset_code='ETH' and p_network in ('ERC20','Arbitrum','Optimism','Base')) or
    (p_asset_code='TON' and p_network='TON') or
    (p_asset_code='TRX' and p_network='TRC20') or
    (p_asset_code='BNB' and p_network='BEP20') or
    (p_asset_code='SOL' and p_network='Solana') or
    (p_asset_code='LTC' and p_network='Litecoin') or
    (p_asset_code='DOGE' and p_network='Dogecoin') or
    (p_asset_code='XRP' and p_network='XRP Ledger')
  ) then raise exception 'Недопустимая сеть для выбранной криптовалюты'; end if;
  if not (
    (p_target_asset_code='USDT' and p_target_network in ('TRC20','ERC20','BEP20','TON','Solana')) or
    (p_target_asset_code='USDC' and p_target_network in ('ERC20','BEP20','Solana','Polygon','Arbitrum')) or
    (p_target_asset_code='BTC' and p_target_network='Bitcoin') or
    (p_target_asset_code='ETH' and p_target_network in ('ERC20','Arbitrum','Optimism','Base')) or
    (p_target_asset_code='TON' and p_target_network='TON') or
    (p_target_asset_code='TRX' and p_target_network='TRC20') or
    (p_target_asset_code='BNB' and p_target_network='BEP20') or
    (p_target_asset_code='SOL' and p_target_network='Solana') or
    (p_target_asset_code='LTC' and p_target_network='Litecoin') or
    (p_target_asset_code='DOGE' and p_target_network='Dogecoin') or
    (p_target_asset_code='XRP' and p_target_network='XRP Ledger')
  ) then raise exception 'Недопустимая сеть для второй криптовалюты'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'Укажите корректное количество'; end if;
  if char_length(coalesce(trim(p_network),'')) not between 2 and 24
     or char_length(coalesce(trim(p_target_network),'')) not between 2 and 24 then
    raise exception 'Укажите сети обеих криптовалют';
  end if;

  select price_usd into v_asset_price from public.micro_board_asset_rates
    where asset_code=p_asset_code and updated_at > now()-interval '10 minutes';
  if v_asset_price is null then raise exception 'Котировки устарели. Обновите страницу и повторите попытку'; end if;
  select price_usd into v_target_price from public.micro_board_asset_rates
    where asset_code=p_target_asset_code and updated_at > now()-interval '10 minutes';
  if v_target_price is null then raise exception 'Нет свежей котировки для второй криптовалюты'; end if;

  v_usd_value := p_amount * v_asset_price;
  if v_usd_value < 1 then raise exception 'Минимальная сумма объявления — эквивалент $1'; end if;
  -- The 5% is a price difference shown between users, never a platform fee.
  v_target_amount := (v_usd_value * 1.05) / v_target_price;

  select coalesce(nullif(trim(username),''), 'VORTEX user')
    into v_username from public.user_profiles where user_id = auth.uid();
  v_username := coalesce(v_username, nullif(auth.jwt()->'user_metadata'->>'username',''), 'VORTEX user');

  insert into public.micro_board_listings(
    user_id,username,direction,asset_code,network,amount,
    target_asset_code,target_network,target_amount,usd_value,premium_percent
  ) values (
    auth.uid(),left(v_username,40),p_direction,p_asset_code,trim(p_network),p_amount,
    p_target_asset_code,trim(p_target_network),v_target_amount,v_usd_value,5
  ) returning id into v_id;

  insert into public.micro_board_audit_log(actor_id,action,listing_id,details)
  values(auth.uid(),'listing_created',v_id,jsonb_build_object('direction',p_direction,'asset',p_asset_code,'target',p_target_asset_code,'usd_value',v_usd_value));
  return v_id;
end;
$$;

create or replace function public.micro_board_close_own_listing(p_listing_id uuid)
returns boolean
language plpgsql security definer
set search_path = public, auth
as $$
begin
  update public.micro_board_listings
    set status='closed',updated_at=now()
  where id=p_listing_id and user_id=auth.uid() and status='active';
  if not found then raise exception 'Объявление не найдено или уже закрыто'; end if;
  insert into public.micro_board_audit_log(actor_id,action,listing_id)
  values(auth.uid(),'listing_closed',p_listing_id);
  return true;
end;
$$;

create or replace function public.micro_board_report_listing(p_listing_id uuid,p_reason text)
returns uuid
language plpgsql security definer
set search_path = public, auth
as $$
declare v_report uuid;
begin
  if auth.uid() is null then raise exception 'Необходимо войти в аккаунт'; end if;
  if char_length(trim(coalesce(p_reason,''))) not between 3 and 500 then raise exception 'Укажите причину жалобы'; end if;
  if not exists(select 1 from public.micro_board_listings where id=p_listing_id and status='active') then
    raise exception 'Объявление недоступно';
  end if;
  insert into public.micro_board_reports(listing_id,reporter_id,reason)
  values(p_listing_id,auth.uid(),trim(p_reason))
  returning id into v_report;
  insert into public.micro_board_audit_log(actor_id,action,listing_id,details)
  values(auth.uid(),'listing_reported',p_listing_id,jsonb_build_object('report_id',v_report));
  return v_report;
exception when unique_violation then
  raise exception 'Вы уже отправляли жалобу на это объявление';
end;
$$;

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
