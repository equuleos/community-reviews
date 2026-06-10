-- =====================================================================
-- Community Reviews — Post moderation workflow (Stage 3a)
-- Run AFTER schema.sql. Expands post statuses to support an approval queue.
-- Statuses: draft, pending, published, rejected, hidden, archived, removed
-- =====================================================================

alter table public.posts drop constraint if exists posts_status_check;
alter table public.posts add constraint posts_status_check
  check (status in ('draft', 'pending', 'published', 'rejected', 'hidden', 'archived', 'removed'));

-- Allow staff to read pending/hidden/rejected posts for moderation
-- (public select policy already allows authors + staff via is_staff()).
-- Seed a default moderation setting so the admin toggle has a value.
insert into public.site_settings (key, value)
values ('moderation', '{"require_post_approval": false}')
on conflict (key) do nothing;
