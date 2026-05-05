-- Migration: create app_users and profiles tables used by the backend
-- Run this in the Supabase SQL editor (Project → SQL Editor → New query)

create extension if not exists pgcrypto;

-- app_users: simple text id used by some deployments
create table if not exists public.app_users (
  id text primary key,
  username text not null unique,
  role text not null,
  password_hash text,
  taluk_id text,
  gp_id text,
  mrf_id text,
  created_at timestamptz default now()
);

-- profiles: UUID id variant (compatible alternative)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  role text not null,
  password_hash text,
  taluk_id text,
  gp_id text,
  mrf_id text,
  created_at timestamptz default now()
);

-- Indexes for quick lookups
create index if not exists idx_app_users_username on public.app_users (username);
create index if not exists idx_profiles_username on public.profiles (username);
