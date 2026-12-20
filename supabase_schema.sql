-- CHIKAS.PH Supabase Database Schema
-- Run this SQL once in your Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

CREATE TABLE IF NOT EXISTS public.chikas_users (
  norm_username TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  gcash_number TEXT NOT NULL DEFAULT '',
  balance_credit NUMERIC NOT NULL DEFAULT 0,
  tokens INTEGER NOT NULL DEFAULT 0,
  profile_pic TEXT NOT NULL DEFAULT '',
  is_obm BOOLEAN NOT NULL DEFAULT FALSE,
  has_vip_pass BOOLEAN NOT NULL DEFAULT FALSE,
  vip_expires_at BIGINT,
  last_device_name TEXT NOT NULL DEFAULT 'Unknown Device',
  last_app_mode TEXT NOT NULL DEFAULT 'Mobile Web',
  client_ip TEXT NOT NULL DEFAULT '127.0.0.1',
  is_account_disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at BIGINT NOT NULL,
  last_seen_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.chikas_presence (
  session_id TEXT PRIMARY KEY,
  username TEXT NOT NULL DEFAULT 'Guest Viewer',
  norm_username TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL DEFAULT 'Guest',
  is_registered BOOLEAN NOT NULL DEFAULT FALSE,
  is_obm BOOLEAN NOT NULL DEFAULT FALSE,
  device_name TEXT NOT NULL DEFAULT 'Unknown Device',
  app_mode TEXT NOT NULL DEFAULT 'Mobile Web',
  client_ip TEXT NOT NULL DEFAULT '127.0.0.1',
  last_seen_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.chikas_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at BIGINT NOT NULL
);

INSERT INTO public.chikas_settings (key, value, updated_at)
VALUES ('obm_switch', '{"obmModelsOnline": true}'::jsonb, (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT)
ON CONFLICT (key) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_chikas_users_last_seen ON public.chikas_users (last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_chikas_presence_last_seen ON public.chikas_presence (last_seen_at DESC);

-- Security Hardening: Enable Row Level Security (RLS) with no public policies.
-- Only backend /api/* routes using SUPABASE_SERVICE_ROLE_KEY (or sb_secret_ key) can read/write these tables.
ALTER TABLE public.chikas_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chikas_presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chikas_settings ENABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload schema';


