-- Migration: Seed demo users for testing
-- Run this in the Supabase SQL editor after migrations 001 and 002
-- These are demo credentials for testing only - replace with real users in production

-- Demo ZP User: admin_zp / demo123
-- Password hash for "demo123" using scrypt (salt:hash format)
INSERT INTO public.app_users (id, username, role, password_hash, taluk_id, gp_id, mrf_id, created_at)
VALUES (
  'zp_demo_001',
  'admin_zp',
  'zp',
  '9141f3213438d1f51d081dd4ffa9d7ed:a194cd7b7f7a0bdc0e8ec5c7fc79cb1d79d6b4cbb36849cc878af4fc8d194a390aeaf670e4cd3e21bd1b9bbe04ab735a51419e4d2e4e6ba3d5c3907f0c1072dc',
  NULL,
  NULL,
  NULL,
  now()
);

-- Demo ZP Record in zps table
INSERT INTO public.zps (id, zp_name, contact, is_complete, created_at)
VALUES (
  'zp_demo_001',
  'Demo District Admin',
  '+91-9999999999',
  false,
  now()
);

-- Demo Taluk for testing
INSERT INTO public.taluks (id, zp_id, taluk_name, contact, households, shops, institutions, swm_sheds, vehicles_count, created_at)
VALUES (
  'taluk_demo_001',
  'zp_demo_001',
  'Demo Taluk',
  '+91-9999999998',
  1000,
  500,
  50,
  5,
  10,
  now()
);
