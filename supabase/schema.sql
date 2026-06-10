-- =====================================================================
-- Community Reviews — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Replaces the former Base44 entity store with Postgres tables + RLS.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  username text unique,
  avatar_url text,
  bio text,
  role text not null default 'member' check (role in ('admin', 'moderator', 'verified_member', 'member', 'guest')),
  reputation integer not null default 0,
  is_banned boolean not null default false,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  color text,
  parent_id uuid references public.categories (id) on delete set null,
  post_count integer not null default 0,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  content text not null,
  rating numeric not null check (rating >= 1 and rating <= 5),
  category text,
  tags text[] default '{}',
  author_id uuid references public.profiles (id) on delete cascade,
  author_name text,
  author_avatar text,
  image_urls text[] default '{}',
  likes integer not null default 0,
  comment_count integer not null default 0,
  view_count integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published', 'archived', 'removed')),
  is_verified boolean not null default false,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Posts (forum)
-- ---------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  content text not null,
  category_id uuid references public.categories (id) on delete set null,
  author_id uuid references public.profiles (id) on delete cascade,
  author_name text,
  author_avatar text,
  tags text[] default '{}',
  upvotes integer not null default 0,
  downvotes integer not null default 0,
  comment_count integer not null default 0,
  view_count integer not null default 0,
  is_pinned boolean not null default false,
  is_featured boolean not null default false,
  is_locked boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived', 'removed')),
  image_urls text[] default '{}',
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Comments
-- ---------------------------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  post_id uuid references public.posts (id) on delete cascade,
  review_id uuid references public.reviews (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete cascade,
  author_name text,
  author_avatar text,
  parent_id uuid references public.comments (id) on delete cascade,
  upvotes integer not null default 0,
  downvotes integer not null default 0,
  is_edited boolean not null default false,
  status text not null default 'active' check (status in ('active', 'removed', 'hidden')),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Surveys & responses
-- ---------------------------------------------------------------------
create table if not exists public.surveys (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  author_id uuid references public.profiles (id) on delete cascade,
  author_name text,
  questions jsonb not null default '[]',
  is_anonymous boolean not null default false,
  response_count integer not null default 0,
  status text not null default 'active' check (status in ('draft', 'active', 'closed')),
  created_date timestamptz not null default now()
);

create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.surveys (id) on delete cascade,
  respondent_id uuid references public.profiles (id) on delete set null,
  respondent_name text,
  answers jsonb not null default '[]',
  is_anonymous boolean not null default false,
  created_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Bookmarks, votes, follows
-- ---------------------------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null,
  target_type text not null check (target_type in ('post', 'review')),
  created_date timestamptz not null default now(),
  unique (user_id, target_id, target_type)
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null,
  target_type text not null check (target_type in ('post', 'comment', 'review')),
  vote_type text not null check (vote_type in ('upvote', 'downvote', 'like')),
  created_date timestamptz not null default now(),
  unique (user_id, target_id, target_type)
);

create table if not exists public.follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_date timestamptz not null default now(),
  unique (follower_id, following_id)
);

-- ---------------------------------------------------------------------
-- Messages & notifications
-- ---------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id text,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  sender_name text,
  sender_avatar text,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  recipient_name text,
  content text not null,
  is_read boolean not null default false,
  file_urls text[] default '{}',
  created_date timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('mention', 'reply', 'upvote', 'follow', 'message', 'badge', 'warning', 'system')),
  title text not null,
  message text,
  link text,
  from_user_id uuid references public.profiles (id) on delete set null,
  from_user_name text,
  is_read boolean not null default false,
  created_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Reports (moderation)
-- ---------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reporter_name text,
  target_id uuid not null,
  target_type text not null check (target_type in ('post', 'comment', 'review', 'user', 'message')),
  reason text not null check (reason in ('spam', 'harassment', 'inappropriate', 'misinformation', 'other')),
  details text,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'resolved', 'dismissed')),
  moderator_id uuid references public.profiles (id) on delete set null,
  moderator_note text,
  created_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Site settings (CMS content for super-admin Site Editor)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}',
  updated_date timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.reviews enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.surveys enable row level security;
alter table public.survey_responses enable row level security;
alter table public.bookmarks enable row level security;
alter table public.votes enable row level security;
alter table public.follows enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.site_settings enable row level security;

-- Helper: is the current user an admin or moderator?
create or replace function public.is_staff()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'moderator')
  );
$$ language sql stable security definer set search_path = public;

create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql stable security definer set search_path = public;

-- Profiles: publicly readable, owner can update own profile, staff can update any
create policy "Profiles are publicly readable" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Staff can update any profile" on public.profiles for update using (public.is_staff());

-- Categories: publicly readable, staff-managed
create policy "Categories are publicly readable" on public.categories for select using (true);
create policy "Staff manage categories" on public.categories for all using (public.is_staff()) with check (public.is_staff());

-- Reviews: published reviews are public; authors manage their own; staff manage all
create policy "Published reviews are public" on public.reviews for select using (status = 'published' or author_id = auth.uid() or public.is_staff());
create policy "Authors create reviews" on public.reviews for insert with check (author_id = auth.uid());
create policy "Authors update own reviews" on public.reviews for update using (author_id = auth.uid() or public.is_staff());
create policy "Authors delete own reviews" on public.reviews for delete using (author_id = auth.uid() or public.is_staff());

-- Posts: same pattern as reviews
create policy "Published posts are public" on public.posts for select using (status = 'published' or author_id = auth.uid() or public.is_staff());
create policy "Authors create posts" on public.posts for insert with check (author_id = auth.uid());
create policy "Authors update own posts" on public.posts for update using (author_id = auth.uid() or public.is_staff());
create policy "Authors delete own posts" on public.posts for delete using (author_id = auth.uid() or public.is_staff());

-- Comments: active comments are public; authors manage their own; staff manage all
create policy "Active comments are public" on public.comments for select using (status = 'active' or author_id = auth.uid() or public.is_staff());
create policy "Authors create comments" on public.comments for insert with check (author_id = auth.uid());
create policy "Authors update own comments" on public.comments for update using (author_id = auth.uid() or public.is_staff());
create policy "Authors delete own comments" on public.comments for delete using (author_id = auth.uid() or public.is_staff());

-- Surveys: active/closed surveys public; authors and staff manage
create policy "Surveys are public" on public.surveys for select using (true);
create policy "Authors create surveys" on public.surveys for insert with check (author_id = auth.uid());
create policy "Authors update own surveys" on public.surveys for update using (author_id = auth.uid() or public.is_staff());
create policy "Authors delete own surveys" on public.surveys for delete using (author_id = auth.uid() or public.is_staff());

-- Survey responses: respondents see their own; survey authors & staff see all responses to their survey
create policy "Respondents read own responses" on public.survey_responses for select using (
  respondent_id = auth.uid()
  or public.is_staff()
  or exists (select 1 from public.surveys s where s.id = survey_id and s.author_id = auth.uid())
);
create policy "Users submit survey responses" on public.survey_responses for insert with check (respondent_id = auth.uid() or respondent_id is null);

-- Bookmarks: owner-only
create policy "Users manage own bookmarks" on public.bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Votes: owner-only write, public read (so vote counts can be derived)
create policy "Votes are publicly readable" on public.votes for select using (true);
create policy "Users manage own votes" on public.votes for insert with check (user_id = auth.uid());
create policy "Users update own votes" on public.votes for update using (user_id = auth.uid());
create policy "Users delete own votes" on public.votes for delete using (user_id = auth.uid());

-- Follows: public read, owner-only write
create policy "Follows are publicly readable" on public.follows for select using (true);
create policy "Users manage own follows" on public.follows for insert with check (follower_id = auth.uid());
create policy "Users delete own follows" on public.follows for delete using (follower_id = auth.uid());

-- Messages: only sender/recipient can read; sender can send
create policy "Participants read own messages" on public.messages for select using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy "Users send messages" on public.messages for insert with check (sender_id = auth.uid());
create policy "Recipients mark messages read" on public.messages for update using (recipient_id = auth.uid());

-- Notifications: owner-only
create policy "Users read own notifications" on public.notifications for select using (user_id = auth.uid());
create policy "Users update own notifications" on public.notifications for update using (user_id = auth.uid());
create policy "System creates notifications" on public.notifications for insert with check (true);

-- Reports: reporters see their own; staff see and manage all
create policy "Reporters read own reports" on public.reports for select using (reporter_id = auth.uid() or public.is_staff());
create policy "Users create reports" on public.reports for insert with check (reporter_id = auth.uid());
create policy "Staff update reports" on public.reports for update using (public.is_staff());

-- Site settings: public read (so the site renders for everyone), admin-only write
create policy "Site settings are publicly readable" on public.site_settings for select using (true);
create policy "Admins manage site settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- Storage bucket for user uploads (avatars, review/post images)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;

create policy "Public can view uploaded files" on storage.objects for select using (bucket_id = 'uploads');
create policy "Authenticated users can upload files" on storage.objects for insert with check (bucket_id = 'uploads' and auth.role() = 'authenticated');
create policy "Users manage their own uploads" on storage.objects for update using (bucket_id = 'uploads' and owner = auth.uid());
create policy "Users delete their own uploads" on storage.objects for delete using (bucket_id = 'uploads' and owner = auth.uid());
