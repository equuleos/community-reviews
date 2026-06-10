-- =====================================================================
-- Community Reviews — Communities system (Stage 2)
-- Run this AFTER schema.sql in the Supabase SQL editor.
-- =====================================================================

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  category text,
  tags text[] default '{}',
  rules text,
  banner_url text,
  icon_url text,
  member_count integer not null default 0,
  post_count integer not null default 0,
  owner_id uuid references public.profiles (id) on delete set null,
  moderator_ids uuid[] default '{}',
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected', 'removed')),
  is_featured boolean not null default false,
  created_date timestamptz not null default now()
);

create table if not exists public.community_members (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'moderator', 'member')),
  created_date timestamptz not null default now(),
  unique (community_id, user_id)
);

-- Link posts to communities (additive; safe if column already exists)
alter table public.posts add column if not exists community_id uuid references public.communities (id) on delete set null;

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.communities enable row level security;
alter table public.community_members enable row level security;

create policy "Approved communities are public" on public.communities
  for select using (status = 'approved' or owner_id = auth.uid() or public.is_staff());
create policy "Users create communities" on public.communities
  for insert with check (owner_id = auth.uid());
create policy "Owners and staff update communities" on public.communities
  for update using (owner_id = auth.uid() or public.is_staff());
create policy "Owners and staff delete communities" on public.communities
  for delete using (owner_id = auth.uid() or public.is_staff());

create policy "Memberships are publicly readable" on public.community_members
  for select using (true);
create policy "Users join communities" on public.community_members
  for insert with check (user_id = auth.uid());
create policy "Users leave communities" on public.community_members
  for delete using (user_id = auth.uid() or public.is_staff());

-- ---------------------------------------------------------------------
-- Keep member_count in sync
-- ---------------------------------------------------------------------
create or replace function public.sync_community_member_count()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    update public.communities set member_count = member_count + 1 where id = new.community_id;
  elsif (tg_op = 'DELETE') then
    update public.communities set member_count = greatest(member_count - 1, 0) where id = old.community_id;
  end if;
  return null;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_community_member_count on public.community_members;
create trigger trg_community_member_count
  after insert or delete on public.community_members
  for each row execute procedure public.sync_community_member_count();

-- ---------------------------------------------------------------------
-- Seed starter communities (idempotent on slug)
-- ---------------------------------------------------------------------
insert into public.communities (name, slug, description, category, member_count, status) values
  ('Muscle Building Hub', 'muscle-building-hub', 'Training, nutrition, and discussion for building lean muscle.', 'Muscle Building', 128000, 'approved'),
  ('Peptide Talk', 'peptide-talk', 'Educational discussion about peptides, research, and recovery.', 'Peptides', 94000, 'approved'),
  ('Weight Loss Injectables', 'weight-loss-injectables', 'Community experiences and education around weight-loss treatments.', 'Weight Loss', 87000, 'approved'),
  ('Men''s Health Forum', 'mens-health-forum', 'Hormone health, bloodwork, and wellness for men.', 'Men''s Health', 76000, 'approved'),
  ('Workout Protocols', 'workout-protocols', 'Share and review training splits and workout programs.', 'Workouts', 64000, 'approved'),
  ('Cycle Education', 'cycle-education', 'Harm-reduction focused education on cycles and stacking.', 'Cycles & Stacking', 51000, 'approved'),
  ('Safety & Bloodwork', 'safety-bloodwork', 'Stay safe: bloodwork, check-ins, and side-effect awareness.', 'Safety & Education', 38000, 'approved'),
  ('Beginner Questions', 'beginner-questions', 'No question is too basic — start your journey here.', 'Safety & Education', 42000, 'approved'),
  ('Transformation Reviews', 'transformation-reviews', 'Before & after stories and honest experience reviews.', 'Weight Loss', 29000, 'approved'),
  ('Recovery & Wellness', 'recovery-wellness', 'Sleep, recovery, and overall wellbeing discussion.', 'Workouts', 33000, 'approved')
on conflict (slug) do nothing;
