-- Migration: Add created_by_user_id to gps table so GP setup can be tied to a GP user

alter table if exists public.gps
  add column if not exists created_by_user_id text;

create index if not exists idx_gps_created_by_user_id on public.gps (created_by_user_id);
