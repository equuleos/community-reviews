-- =====================================================================
-- Profile extensions — adds cover image and social links
-- Run in Supabase SQL editor AFTER schema.sql.
-- =====================================================================

alter table public.profiles
  add column if not exists cover_image_url text,
  add column if not exists social_links     jsonb not null default '{}';
