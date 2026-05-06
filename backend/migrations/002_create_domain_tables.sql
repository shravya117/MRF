-- Migration: Create domain tables used by ZP, GP, and MRF
-- Run this in the Supabase SQL editor or apply to your database.

create table if not exists public.zps (
  id text primary key,
  zp_name text not null,
  contact text,
  is_complete boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.taluks (
  id text primary key,
  zp_id text,
  taluk_name text not null,
  contact text,
  households integer default 0,
  shops integer default 0,
  institutions integer default 0,
  swm_sheds integer default 0,
  vehicles_count integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.gps (
  id text primary key,
  taluk_id text,
  taluk_name text,
  gp_name text not null,
  households integer default 0,
  shops integer default 0,
  institutions integer default 0,
  pdo_contact text,
  is_complete boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.mrfs (
  id text primary key,
  taluk_id text,
  zp_id text,
  mrf_name text not null,
  operator_name text,
  manpower integer default 0,
  contact text,
  is_complete boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.vehicles (
  id text primary key,
  uuid text,
  registration_number text,
  vehicle_type text,
  condition text,
  gp_id text,
  mrf_id text,
  created_at timestamptz default now()
);

create table if not exists public.daily_waste_entries (
  id text primary key,
  gp_id text not null,
  date date,
  households_covered integer default 0,
  shops_covered integer default 0,
  wet_waste numeric default 0,
  dry_waste numeric default 0,
  sanitary_waste numeric default 0,
  stored_waste numeric default 0,
  dispatched_waste numeric default 0,
  created_at timestamptz default now()
);

create table if not exists public.financial_entries (
  id text primary key,
  mrf_id text not null,
  date date,
  plastic_sold numeric default 0,
  plastic_revenue numeric default 0,
  rdf numeric default 0,
  rdf_revenue numeric default 0,
  road_usage numeric default 0,
  road_usage_revenue numeric default 0,
  other_waste numeric default 0,
  other_revenue numeric default 0,
  total_revenue numeric default 0,
  expenses numeric default 0,
  profit_loss numeric default 0,
  created_at timestamptz default now()
);

create table if not exists public.gp_mrf_mappings (
  id text primary key,
  gp_id text not null,
  gp_name text,
  mrf_id text not null,
  mrf_name text,
  created_at timestamptz default now()
);

create table if not exists public.waste_requests (
  id text primary key,
  gp_id text not null,
  gp_name text,
  mrf_id text not null,
  quantity numeric default 0,
  status text default 'pending',
  scheduled_date date,
  scheduled_time text,
  vehicle_id text,
  created_at timestamptz default now()
);

create table if not exists public.waste_received (
  id text primary key,
  mrf_id text not null,
  request_id text,
  gp_id text,
  gp_name text,
  weighbridge_weight numeric default 0,
  received_date date,
  created_at timestamptz default now()
);

create table if not exists public.supervisors (
  id text primary key,
  name text not null,
  contact text,
  gp_id text,
  mrf_id text,
  created_at timestamptz default now()
);

create table if not exists public.swm_sheds (
  id text primary key,
  taluk_id text,
  location text,
  capacity numeric default 0,
  created_at timestamptz default now()
);

create index if not exists idx_taluks_zp_id on public.taluks (zp_id);
create index if not exists idx_gps_taluk_id on public.gps (taluk_id);
create index if not exists idx_mrfs_taluk_id on public.mrfs (taluk_id);
create index if not exists idx_vehicles_gp_id on public.vehicles (gp_id);
create index if not exists idx_vehicles_mrf_id on public.vehicles (mrf_id);
create index if not exists idx_daily_waste_gp_id on public.daily_waste_entries (gp_id);
create index if not exists idx_financial_mrf_id on public.financial_entries (mrf_id);
create index if not exists idx_gpmrf_gp_id on public.gp_mrf_mappings (gp_id);
create index if not exists idx_waste_received_mrf_id on public.waste_received (mrf_id);
create index if not exists idx_supervisors_gp_id on public.supervisors (gp_id);
create index if not exists idx_supervisors_mrf_id on public.supervisors (mrf_id);
