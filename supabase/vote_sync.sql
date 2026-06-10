-- =====================================================================
-- Atomic vote handler + aggregate counter sync
-- Run this in the Supabase SQL editor AFTER schema.sql.
-- =====================================================================

-- cast_vote(target_id, target_type, vote_type)
-- Handles insert / toggle-off / switch in one round-trip.
-- Also keeps upvotes / downvotes / likes columns accurate.
create or replace function public.cast_vote(
  p_target_id   uuid,
  p_target_type text,   -- 'post' | 'comment' | 'review'
  p_vote_type   text    -- 'upvote' | 'downvote' | 'like'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id  uuid := auth.uid();
  v_existing public.votes%rowtype;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_existing
  from public.votes
  where user_id    = v_user_id
    and target_id   = p_target_id
    and target_type = p_target_type;

  -- Same vote again → remove (toggle off)
  if v_existing.id is not null and v_existing.vote_type = p_vote_type then
    delete from public.votes where id = v_existing.id;

    if p_target_type = 'post' then
      update public.posts set
        upvotes   = greatest(upvotes   - (case when p_vote_type = 'upvote'   then 1 else 0 end), 0),
        downvotes = greatest(downvotes - (case when p_vote_type = 'downvote' then 1 else 0 end), 0)
      where id = p_target_id;
    elsif p_target_type = 'comment' then
      update public.comments set
        upvotes   = greatest(upvotes   - (case when p_vote_type = 'upvote'   then 1 else 0 end), 0),
        downvotes = greatest(downvotes - (case when p_vote_type = 'downvote' then 1 else 0 end), 0)
      where id = p_target_id;
    elsif p_target_type = 'review' then
      update public.reviews set likes = greatest(likes - 1, 0) where id = p_target_id;
    end if;

    return jsonb_build_object('action', 'removed', 'vote_type', p_vote_type);

  -- Different vote → switch
  elsif v_existing.id is not null then
    update public.votes set vote_type = p_vote_type where id = v_existing.id;

    if p_target_type = 'post' then
      update public.posts set
        upvotes   = greatest(upvotes   + (case when p_vote_type = 'upvote'   then 1 else -1 end), 0),
        downvotes = greatest(downvotes + (case when p_vote_type = 'downvote' then 1 else -1 end), 0)
      where id = p_target_id;
    elsif p_target_type = 'comment' then
      update public.comments set
        upvotes   = greatest(upvotes   + (case when p_vote_type = 'upvote'   then 1 else -1 end), 0),
        downvotes = greatest(downvotes + (case when p_vote_type = 'downvote' then 1 else -1 end), 0)
      where id = p_target_id;
    end if;

    return jsonb_build_object('action', 'changed', 'vote_type', p_vote_type, 'prev_vote', v_existing.vote_type);

  -- New vote
  else
    insert into public.votes (user_id, target_id, target_type, vote_type)
    values (v_user_id, p_target_id, p_target_type, p_vote_type);

    if p_target_type = 'post' then
      update public.posts set
        upvotes   = upvotes   + (case when p_vote_type = 'upvote'   then 1 else 0 end),
        downvotes = downvotes + (case when p_vote_type = 'downvote' then 1 else 0 end)
      where id = p_target_id;
    elsif p_target_type = 'comment' then
      update public.comments set
        upvotes   = upvotes   + (case when p_vote_type = 'upvote'   then 1 else 0 end),
        downvotes = downvotes + (case when p_vote_type = 'downvote' then 1 else 0 end)
      where id = p_target_id;
    elsif p_target_type = 'review' then
      update public.reviews set likes = likes + 1 where id = p_target_id;
    end if;

    return jsonb_build_object('action', 'added', 'vote_type', p_vote_type);
  end if;
end;
$$;

-- =====================================================================
-- Bookmark toggle helper (avoids unique-constraint errors on double-click)
-- =====================================================================
create or replace function public.toggle_bookmark(
  p_target_id   uuid,
  p_target_type text   -- 'post' | 'review'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.bookmarks%rowtype;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_existing
  from public.bookmarks
  where user_id    = v_user_id
    and target_id   = p_target_id
    and target_type = p_target_type;

  if v_existing.id is not null then
    delete from public.bookmarks where id = v_existing.id;
    return jsonb_build_object('bookmarked', false);
  else
    insert into public.bookmarks (user_id, target_id, target_type)
    values (v_user_id, p_target_id, p_target_type);
    return jsonb_build_object('bookmarked', true);
  end if;
end;
$$;
