-- VORTEX UNIT: permanent listing deletion by admin/moderator
-- Run once in Supabase SQL Editor.

create or replace function public.micro_board_delete_listing(p_listing_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_username text;
  v_direction text;
  v_asset text;
  v_target text;
begin
  if auth.uid() is null or not public.is_micro_board_staff() then
    raise exception 'Недостаточно прав';
  end if;

  select username, direction, asset_code, target_asset_code
    into v_username, v_direction, v_asset, v_target
  from public.micro_board_listings
  where id = p_listing_id
  for update;

  if not found then
    raise exception 'Объявление не найдено';
  end if;

  delete from public.micro_board_listings
  where id = p_listing_id;

  insert into public.micro_board_audit_log(actor_id, action, listing_id, details)
  values (
    auth.uid(),
    'listing_deleted',
    null,
    jsonb_build_object(
      'deleted_listing_id', p_listing_id,
      'username', v_username,
      'direction', v_direction,
      'asset', v_asset,
      'target', v_target
    )
  );

  return true;
end;
$$;

revoke all on function public.micro_board_delete_listing(uuid) from public;
grant execute on function public.micro_board_delete_listing(uuid) to authenticated;
