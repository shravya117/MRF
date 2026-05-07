-- Migration: Add created_by_user_id to MRF setup tracking
-- This allows tracking which operator created the MRF setup

ALTER TABLE public.mrfs
ADD COLUMN IF NOT EXISTS created_by_user_id text;

-- Create an index for faster lookups by user
CREATE INDEX IF NOT EXISTS idx_mrfs_created_by_user_id ON public.mrfs (created_by_user_id);
