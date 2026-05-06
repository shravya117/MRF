-- Migration: Fix taluks schema to match backend expectations
-- Run this in the Supabase SQL editor after the earlier schema was applied.

alter table public.taluks add column if not exists taluk_name text;
update public.taluks set taluk_name = name where taluk_name is null;

alter table public.taluks add column if not exists contact text;
alter table public.taluks add column if not exists households integer default 0;
alter table public.taluks add column if not exists shops integer default 0;
alter table public.taluks add column if not exists institutions integer default 0;
alter table public.taluks add column if not exists swm_sheds integer default 0;
alter table public.taluks add column if not exists vehicles_count integer default 0;
