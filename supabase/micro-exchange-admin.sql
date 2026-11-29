-- VORTEX UNIT · Micro Exchange administration
-- Run once in Supabase SQL Editor. Real payouts remain disabled until a verified provider is connected.

create table if not exists public.micro_exchange_settings (
  id boolean primary key default true check (id = true),
  enabled boolean not null default false,
  provider_ready boolean not null default false,
  min_amount_usd numeric(18,2) not null default 1 check (min_amount_usd >= 1),
  max_amount_usd numeric(18,2) not null default 500 check (max_amount_usd >= min_amount_usd),
  fee_percent numeric(7,4) not null default 0 check (fee_percent >= 0 and fee_percent <= 25),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

insert into public.micro_exchange_settings(id) values (true)
on conflict (id) do nothing;

create table if not exists public.micro_exchange_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  asset_code text not null check (asset_code in ('USDT','BTC','ETH','TON','USDC')),
  network text not null,
  amount_usd numeric(18,2) not null check (amount_usd > 0),
  payout_currency text not null check (payout_currency in ('UAH','EUR','USD')),
  payout_bank text not null,
  status text not null default 'pending'
    check (status in ('pending','reviewing','rejected','awaiting_provider','processing','paid')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists micro_exchange_requests_created_idx
  on public.micro_exchange_requests(created_at desc);
create index if not exists micro_exchange_requests_user_idx
  on public.micro_exchange_requests(user_id, created_at desc);

alter table public.micro_exchange_settings enable row level security;
alter table public.micro_exchange_requests enable row level security;

drop policy if exists "Micro exchange settings readable by authenticated" on public.micro_exchange_settings;
create policy "Micro exchange settings readable by authenticated"
  on public.micro_exchange_settings for select to authenticated using (true);

drop policy if exists "Admins read micro exchange requests" on public.micro_exchange_requests;
create policy "Admins read micro exchange requests"
  on public.micro_exchange_requests for select to authenticated using (public.is_admin());

drop policy if exists "Users read own micro exchange requests" on public.micro_exchange_requests;
create policy "Users read own micro exchange requests"
  on public.micro_exchange_requests for select to authenticated using (user_id = auth.uid());

drop policy if exists "Users create micro exchange requests when live" on public.micro_exchange_requests;
create policy "Users create micro exchange requests when live"
  on public.micro_exchange_requests for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and admin_note is null
    and exists (
      select 1 from public.micro_exchange_settings s
      where s.id = true and s.enabled = true and s.provider_ready = true
        and amount_usd >= s.min_amount_usd and amount_usd <= s.max_amount_usd
    )
  );

revoke insert, update, delete on public.micro_exchange_settings from anon, authenticated;
revoke update, delete on public.micro_exchange_requests from anon, authenticated;
grant select on public.micro_exchange_settings to authenticated;
grant select, insert on public.micro_exchange_requests to authenticated;

create or replace function public.admin_update_micro_exchange_settings(
  p_enabled boolean,
  p_min_amount_usd numeric,
  p_max_amount_usd numeric,
  p_fee_percent numeric
) returns jsonb
language plpgsql security definer
set search_path = public, auth
as $$
declare v_provider_ready boolean;
begin
  if not public.is_admin() then raise exception 'Недостаточно прав администратора'; end if;
  if p_min_amount_usd is null or p_min_amount_usd < 1
     or p_max_amount_usd is null or p_max_amount_usd < p_min_amount_usd
     or p_fee_percent is null or p_fee_percent < 0 or p_fee_percent > 25 then
    raise exception 'Некорректные лимиты или комиссия';
  end if;

  select provider_ready into v_provider_ready
  from public.micro_exchange_settings where id = true for update;

  if coalesce(p_enabled,false) and not coalesce(v_provider_ready,false) then
    raise exception 'Нельзя включить приём заявок: подтверждённый платёжный партнёр ещё не подключён';
  end if;

  update public.micro_exchange_settings
  set enabled = coalesce(p_enabled,false),
      min_amount_usd = p_min_amount_usd,
      max_amount_usd = p_max_amount_usd,
      fee_percent = p_fee_percent,
      updated_at = now(),
      updated_by = auth.uid()
  where id = true;

  insert into public.admin_audit_log(admin_id, action, entity_type, entity_id, details)
  values (auth.uid(), 'micro_exchange_settings_updated', 'micro_exchange_settings', null,
    jsonb_build_object('enabled',p_enabled,'min_amount_usd',p_min_amount_usd,
      'max_amount_usd',p_max_amount_usd,'fee_percent',p_fee_percent));

  return jsonb_build_object('enabled',p_enabled,'provider_ready',v_provider_ready);
end;
$$;

create or replace function public.admin_review_micro_exchange(
  p_request_id uuid,
  p_status text,
  p_note text default null
) returns jsonb
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then raise exception 'Недостаточно прав администратора'; end if;
  if p_status not in ('reviewing','rejected') then
    raise exception 'Доступны только проверка или отклонение. Отметка об оплате возможна только после подтверждения платёжного провайдера.';
  end if;

  update public.micro_exchange_requests
  set status = p_status,
      admin_note = nullif(trim(coalesce(p_note,'')),''),
      updated_at = now()
  where id = p_request_id and status in ('pending','reviewing');

  if not found then raise exception 'Заявка не найдена или уже обработана'; end if;

  insert into public.admin_audit_log(admin_id, action, entity_type, entity_id, details)
  values (auth.uid(), 'micro_exchange_request_reviewed', 'micro_exchange_request', p_request_id,
    jsonb_build_object('status',p_status,'note',p_note));

  return jsonb_build_object('id',p_request_id,'status',p_status);
end;
$$;

revoke all on function public.admin_update_micro_exchange_settings(boolean,numeric,numeric,numeric) from public;
revoke all on function public.admin_review_micro_exchange(uuid,text,text) from public;
grant execute on function public.admin_update_micro_exchange_settings(boolean,numeric,numeric,numeric) to authenticated;
grant execute on function public.admin_review_micro_exchange(uuid,text,text) to authenticated;
