import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, Clock, Eye, Bookmark, Share2, Flag,
  MoreHorizontal, Pin, Sparkles, Lock, Trash2, Pencil
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import VoteButtons from '@/components/shared/VoteButtons';
import UserAvatar from '@/components/shared/UserAvatar';
import CommentSection from '@/components/shared/CommentSection';
import ReactMarkdown from 'react-markdown';
import SEO from '@/components/shared/SEO';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: post, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: () => db.entities.Post.filter({ id }, '', 1).then(r => r[0]),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => db.entities.Category.list(),
  });

  const [bookmarked, setBookmarked] = useState(false);

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('toggle_bookmark', {
        p_target_id: id,
        p_target_type: 'post',
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => setBookmarked(data.bookmarked),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Post not found</h2>
        <Button onClick={() => navigate('/forum')}>Back to Forum</Button>
      </div>
    );
  }

  const category = categories.find(c => c.id === post.category_id);
  const timeAgo = post.created_date ? formatDistanceToNow(new Date(post.created_date), { addSuffix: true }) : '';
  const isAuthor = user?.id === post.author_id;
  const isMod = user?.role === 'admin' || user?.role === 'moderator';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title={post?.title}
        description={post?.content?.slice(0, 160)}
        image={post?.image_urls?.[0]}
        url={`/post/${post?.id}`}
      />
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <article className="bg-card rounded-xl border border-border overflow-hidden">
        {/* Image gallery */}
        {post.image_urls?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 bg-muted">
            {post.image_urls.map((url, i) => (
              <div key={i} className={`overflow-hidden ${post.image_urls.length === 1 ? 'sm:col-span-2 aspect-video' : 'aspect-video'}`}>
                <img src={url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {post.is_pinned && (
              <Badge className="bg-primary/10 text-primary border-0"><Pin className="w-3 h-3 mr-1" /> Pinned</Badge>
            )}
            {post.is_featured && (
              <Badge className="bg-accent/10 text-accent border-0"><Sparkles className="w-3 h-3 mr-1" /> Featured</Badge>
            )}
            {post.is_locked && (
              <Badge variant="secondary"><Lock className="w-3 h-3 mr-1" /> Locked</Badge>
            )}
            {category && <Badge variant="secondary">{category.name}</Badge>}
          </div>

          {/* Title */}
          <h1 className="font-heading font-bold text-2xl sm:text-3xl leading-tight mb-4">
            {post.title}
          </h1>

          {/* Author & Meta */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6 pb-6 border-b border-border">
            <div className="flex items-center gap-3">
              <UserAvatar userId={post.author_id} name={post.author_name} avatar={post.author_avatar} size="md" />
              <div>
                <p className="font-medium">{post.author_name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {timeAgo}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.view_count || 0} views</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <VoteButtons targetId={post.id} targetType="post" upvotes={post.upvotes} downvotes={post.downvotes} />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => user ? bookmarkMutation.mutate() : navigate('/login')}
                className={bookmarked ? 'text-primary' : 'text-muted-foreground'}
              >
                <Bookmark className="w-5 h-5" fill={bookmarked ? 'currentColor' : 'none'} />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
              }}>
                <Share2 className="w-5 h-5" />
              </Button>

              {(isAuthor || isMod) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {isAuthor && <DropdownMenuItem><Pencil className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>}
                    {isMod && <DropdownMenuItem><Pin className="w-4 h-4 mr-2" /> {post.is_pinned ? 'Unpin' : 'Pin'}</DropdownMenuItem>}
                    {isMod && <DropdownMenuItem><Lock className="w-4 h-4 mr-2" /> {post.is_locked ? 'Unlock' : 'Lock'}</DropdownMenuItem>}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem><Flag className="w-4 h-4 mr-2" /> Report</DropdownMenuItem>
                    {(isAuthor || isMod) && (
                      <DropdownMenuItem className="text-destructive"><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-sm dark:prose-invert max-w-none mb-8">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mb-8 pb-8 border-b border-border">
              {post.tags.map(tag => (
                <Badge key={tag} variant="outline">{tag}</Badge>
              ))}
            </div>
          )}

          {/* Comments */}
          {!post.is_locked ? (
            <CommentSection postId={post.id} />
          ) : (
            <div className="text-center py-8 bg-secondary/50 rounded-xl">
              <Lock className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">This thread is locked</p>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}