-- Migration: Add unique constraint to vehicle registration number
-- Prevents duplicate vehicle registrations

ALTER TABLE public.vehicles
ADD CONSTRAINT unique_registration_number UNIQUE (registration_number);

-- Remove the uuid column as it's not needed
ALTER TABLE public.vehicles
DROP COLUMN IF EXISTS uuid;
