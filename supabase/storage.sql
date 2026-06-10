-- =====================================================================
-- Community Reviews — Storage setup for image uploads
-- Run this in the Supabase SQL Editor. Safe to run more than once.
-- Creates the public "uploads" bucket and locks writes down per-user.
-- =====================================================================

-- Create (or update) the bucket: public read, 5 MB limit, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'uploads', 'uploads', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

-- Clean up older policies if present, then recreate.
drop policy if exists "Public can view uploaded files" on storage.objects;
drop policy if exists "Authenticated users can upload files" on storage.objects;
drop policy if exists "Users manage their own uploads" on storage.objects;
drop policy if exists "Users delete their own uploads" on storage.objects;

-- Anyone can view (bucket is public).
create policy "Public can view uploaded files"
  on storage.objects for select
  using (bucket_id = 'uploads');

-- Logged-in users may upload ONLY into their own folder: uploads/<their-uid>/...
create policy "Users upload to own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'uploads'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users may update/delete only their own files.
create policy "Users update own uploads"
  on storage.objects for update to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users delete own uploads"
  on storage.objects for delete to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = auth.uid()::text);
