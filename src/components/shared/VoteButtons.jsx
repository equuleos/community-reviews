import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowBigUp, ArrowBigDown, Heart } from 'lucide-react';
import { supabase, db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { cn } from '@/lib/utils';

// mode="vote"  → up/down arrows (posts, comments)
// mode="like"  → heart toggle (reviews)
export default function VoteButtons({
  targetId,
  targetType,
  upvotes = 0,
  downvotes = 0,
  likes = 0,
  vertical = false,
  mode = 'vote',
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userVote, setUserVote] = useState(null);   // existing vote object
  const [score, setScore] = useState(mode === 'like' ? likes : upvotes - downvotes);
  const [loading, setLoading] = useState(false);

  // Load the user's current vote on mount
  useEffect(() => {
    if (!user?.id || !targetId) return;
    db.entities.Vote.filter({ user_id: user.id, target_id: targetId, target_type: targetType })
      .then((votes) => {
        if (votes.length > 0) setUserVote(votes[0]);
      })
      .catch(() => {});
  }, [user?.id, targetId, targetType]);

  // Sync score from parent props when post/review data reloads
  useEffect(() => {
    setScore(mode === 'like' ? likes : upvotes - downvotes);
  }, [upvotes, downvotes, likes, mode]);

  const castVote = async (voteType) => {
    if (!user) { navigate('/login'); return; }
    if (loading) return;
    setLoading(true);

    // Optimistic UI update
    const prev = { userVote, score };
    if (userVote?.vote_type === voteType) {
      // toggle off
      setUserVote(null);
      setScore((s) => (voteType === 'upvote' || voteType === 'like' ? s - 1 : s + 1));
    } else if (userVote) {
      // switch direction
      setUserVote({ ...userVote, vote_type: voteType });
      setScore((s) => (voteType === 'upvote' ? s + 2 : s - 2));
    } else {
      // new vote
      setUserVote({ vote_type: voteType });
      setScore((s) => (voteType === 'upvote' || voteType === 'like' ? s + 1 : s - 1));
    }

    try {
      const { error } = await supabase.rpc('cast_vote', {
        p_target_id: targetId,
        p_target_type: targetType,
        p_vote_type: voteType,
      });
      if (error) throw error;
    } catch {
      // roll back optimistic update on failure
      setUserVote(prev.userVote);
      setScore(prev.score);
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'like') {
    const liked = userVote?.vote_type === 'like';
    return (
      <button
        onClick={() => castVote('like')}
        disabled={loading}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all',
          liked
            ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400'
            : 'text-muted-foreground hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-900/20'
        )}
      >
        <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
        {score}
      </button>
    );
  }

  return (
    <div className={cn('flex items-center gap-1', vertical ? 'flex-col' : 'flex-row')}>
      <button
        onClick={() => castVote('upvote')}
        disabled={loading}
        className={cn(
          'p-1 rounded-md transition-all hover:bg-primary/10',
          userVote?.vote_type === 'upvote' ? 'text-primary' : 'text-muted-foreground'
        )}
      >
        <ArrowBigUp className="w-6 h-6" fill={userVote?.vote_type === 'upvote' ? 'currentColor' : 'none'} />
      </button>
      <span className={cn(
        'text-sm font-semibold min-w-[2ch] text-center',
        score > 0 && 'text-primary',
        score < 0 && 'text-destructive',
        score === 0 && 'text-muted-foreground',
      )}>
        {score}
      </span>
      <button
        onClick={() => castVote('downvote')}
        disabled={loading}
        className={cn(
          'p-1 rounded-md transition-all hover:bg-destructive/10',
          userVote?.vote_type === 'downvote' ? 'text-destructive' : 'text-muted-foreground'
        )}
      >
        <ArrowBigDown className="w-6 h-6" fill={userVote?.vote_type === 'downvote' ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}
