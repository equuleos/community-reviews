import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Reply, MoreHorizontal, Flag, Trash2, Pencil } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import VoteButtons from './VoteButtons';
import UserAvatar from './UserAvatar';

function CommentItem({ comment, onReply, depth = 0, allComments, postId, reviewId }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const replies = allComments.filter(c => c.parent_id === comment.id);
  const timeAgo = comment.created_date ? formatDistanceToNow(new Date(comment.created_date), { addSuffix: true }) : '';

  const updateMutation = useMutation({
    mutationFn: (data) => db.entities.Comment.update(comment.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => db.entities.Comment.update(comment.id, { status: 'removed' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments'] }),
  });

  if (comment.status === 'removed') {
    return (
      <div className="py-3 pl-4 border-l-2 border-border text-sm text-muted-foreground italic">
        [Comment removed]
      </div>
    );
  }

  return (
    <div className={depth > 0 ? 'ml-6 sm:ml-10 border-l-2 border-border pl-4' : ''}>
      <div className="py-3 group">
        <div className="flex items-start gap-3">
          <UserAvatar userId={comment.author_id} name={comment.author_name} avatar={comment.author_avatar} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{comment.author_name || 'Anonymous'}</span>
              <span className="text-xs text-muted-foreground">{timeAgo}</span>
              {comment.is_edited && <span className="text-xs text-muted-foreground">(edited)</span>}
            </div>

            {editing ? (
              <div className="mt-2 space-y-2">
                <Textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="min-h-[80px]" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => updateMutation.mutate({ content: editContent, is_edited: true })}>
                    Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <p className="text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 mt-2">
              <VoteButtons targetId={comment.id} targetType="comment" upvotes={comment.upvotes} downvotes={comment.downvotes} />
              {depth < 3 && (
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground h-7" onClick={() => onReply(comment)}>
                  <Reply className="w-3 h-3 mr-1" /> Reply
                </Button>
              )}
              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {user.id === comment.author_id && (
                      <>
                        <DropdownMenuItem onClick={() => setEditing(true)}>
                          <Pencil className="w-4 h-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => deleteMutation.mutate()} className="text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem><Flag className="w-4 h-4 mr-2" /> Report</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Replies */}
      {replies.map(reply => (
        <CommentItem
          key={reply.id}
          comment={reply}
          onReply={onReply}
          depth={depth + 1}
          allComments={allComments}
          postId={postId}
          reviewId={reviewId}
        />
      ))}
    </div>
  );
}

export default function CommentSection({ postId, reviewId }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  const filter = {};
  if (postId) filter.post_id = postId;
  if (reviewId) filter.review_id = reviewId;

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['comments', postId, reviewId],
    queryFn: () => db.entities.Comment.filter(filter, 'created_date', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => db.entities.Comment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      setContent('');
      setReplyingTo(null);
    },
  });

  const handleSubmit = () => {
    if (!content.trim() || !user) return;
    createMutation.mutate({
      content: content.trim(),
      post_id: postId || null,
      review_id: reviewId || null,
      author_id: user.id,
      author_name: user.full_name || user.username || 'Anonymous',
      author_avatar: user.avatar_url || '',
      parent_id: replyingTo?.id || null,
    });
  };

  const topLevelComments = comments.filter(c => !c.parent_id);

  return (
    <div>
      <h3 className="font-heading font-semibold text-lg flex items-center gap-2 mb-4">
        <MessageSquare className="w-5 h-5" /> {comments.length} Comments
      </h3>

      {/* New Comment */}
      {user ? (
        <div className="mb-6 bg-card rounded-xl border border-border p-4">
          {replyingTo && (
            <div className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
              Replying to <span className="font-medium text-foreground">{replyingTo.author_name}</span>
              <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setReplyingTo(null)}>Cancel</Button>
            </div>
          )}
          <Textarea
            placeholder="Write a comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[80px] resize-y mb-3"
          />
          <Button onClick={handleSubmit} disabled={!content.trim() || createMutation.isPending} size="sm">
            Post Comment
          </Button>
        </div>
      ) : (
        <div className="text-center py-6 bg-card rounded-xl border border-dashed border-border mb-6">
          <p className="text-muted-foreground text-sm">Sign in to join the discussion</p>
        </div>
      )}

      {/* Comments */}
      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-8 h-8 bg-muted rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-muted rounded w-1/4" />
                <div className="h-3 bg-muted rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {topLevelComments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={setReplyingTo}
              allComments={comments}
              postId={postId}
              reviewId={reviewId}
            />
          ))}
        </div>
      )}
    </div>
  );
}