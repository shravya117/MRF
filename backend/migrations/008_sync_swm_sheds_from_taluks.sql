-- Migration: Backfill and keep swm_sheds in sync with taluks.swm_sheds
-- This normalizes shed counts into one row per shed so the dashboard can use COUNT(*).

delete from public.swm_sheds
where taluk_id is not null;

insert into public.swm_sheds (id, taluk_id, created_at)
select
  tal.id || '-shed-' || gs.n,
  tal.id,
  coalesce(tal.created_at, now())
from public.taluks tal
join generate_series(1, greatest(coalesce(tal.swm_sheds, 0), 0)) as gs(n)
  on true;

create or replace function public.sync_swm_sheds_from_taluks()
returns trigger
language plpgsql
as $$
declare
  taluk_id_value text;
  swm_sheds_value integer;
  created_at_value timestamptz;
begin
  if tg_op = 'DELETE' then
    delete from public.swm_sheds
    where taluk_id = old.id;
    return old;
  end if;

  taluk_id_value := new.id;
  swm_sheds_value := coalesce(new.swm_sheds, 0);
  created_at_value := coalesce(new.created_at, now());

  delete from public.swm_sheds
  where taluk_id = taluk_id_value;

  if swm_sheds_value > 0 then
    insert into public.swm_sheds (id, taluk_id, created_at)
    select
      taluk_id_value || '-shed-' || gs.n,
      taluk_id_value,
      created_at_value
    from generate_series(1, swm_sheds_value) as gs(n);
  end if;

  return new;
end;
$$;

drop trigger if exists trg_sync_swm_sheds_from_taluks on public.taluks;

create trigger trg_sync_swm_sheds_from_taluks
after insert or update of taluk_name, swm_sheds, created_at or delete on public.taluks
for each row
execute function public.sync_swm_sheds_from_taluks();