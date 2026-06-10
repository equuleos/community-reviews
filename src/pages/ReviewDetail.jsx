import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase, db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft, Clock, Eye, Bookmark, Share2, Flag,
  CheckCircle, MoreHorizontal, Pencil, Trash2
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';
import StarRating from '@/components/shared/StarRating';
import UserAvatar from '@/components/shared/UserAvatar';
import VoteButtons from '@/components/shared/VoteButtons';
import CommentSection from '@/components/shared/CommentSection';
import ReactMarkdown from 'react-markdown';
import SEO from '@/components/shared/SEO';

export default function ReviewDetail() {
  const { idOrSlug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['review', idOrSlug],
    queryFn: async () => {
      // Try slug first, then id
      let results = await db.entities.Review.filter({ slug: idOrSlug }, '', 1);
      if (results.length === 0) {
        results = await db.entities.Review.filter({ id: idOrSlug }, '', 1);
      }
      return results;
    },
  });

  const review = reviews[0];

  const [bookmarked, setBookmarked] = useState(false);

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('toggle_bookmark', {
        p_target_id: review.id,
        p_target_type: 'review',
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
          <div className="aspect-video bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Review not found</h2>
        <Button onClick={() => navigate('/reviews')}>Back to Reviews</Button>
      </div>
    );
  }

  const timeAgo = review.created_date ? formatDistanceToNow(new Date(review.created_date), { addSuffix: true }) : '';
  const isAuthor = user?.id === review.author_id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title={review?.title}
        description={review?.content?.slice(0, 160)}
        image={review?.image_urls?.[0]}
        url={`/review/${review?.slug || review?.id}`}
      />
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <article className="bg-card rounded-xl border border-border overflow-hidden">
        {/* Images */}
        {review.image_urls?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {review.image_urls.map((url, i) => (
              <div key={i} className={`overflow-hidden ${review.image_urls.length === 1 ? 'sm:col-span-2 aspect-video' : 'aspect-video'}`}>
                <img src={url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* Rating */}
          <div className="flex items-center gap-3 mb-3">
            <StarRating rating={review.rating} readonly size="lg" />
            <span className="text-2xl font-bold">{review.rating}.0</span>
            {review.is_verified && (
              <Badge className="bg-primary/10 text-primary border-0">
                <CheckCircle className="w-3 h-3 mr-1" /> Verified
              </Badge>
            )}
          </div>

          {/* Category & Tags */}
          <div className="flex gap-1.5 flex-wrap mb-3">
            {review.category && <Badge variant="secondary">{review.category}</Badge>}
            {review.tags?.map(tag => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>

          {/* Title */}
          <h1 className="font-heading font-bold text-2xl sm:text-3xl leading-tight mb-4">
            {review.title}
          </h1>

          {/* Author */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6 pb-6 border-b border-border">
            <div className="flex items-center gap-3">
              <UserAvatar userId={review.author_id} name={review.author_name} avatar={review.author_avatar} size="md" />
              <div>
                <p className="font-medium">{review.author_name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {timeAgo}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {review.view_count || 0} views</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <VoteButtons
                targetId={review.id}
                targetType="review"
                likes={review.likes || 0}
                mode="like"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => user ? bookmarkMutation.mutate() : navigate('/login')}
                className={bookmarked ? 'text-primary' : 'text-muted-foreground'}
              >
                <Bookmark className="w-5 h-5" fill={bookmarked ? 'currentColor' : 'none'} />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => navigator.clipboard.writeText(window.location.href)}>
                <Share2 className="w-5 h-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon"><MoreHorizontal className="w-5 h-5" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {isAuthor && <DropdownMenuItem><Pencil className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>}
                  <DropdownMenuItem><Flag className="w-4 h-4 mr-2" /> Report</DropdownMenuItem>
                  {isAuthor && (
                    <DropdownMenuItem className="text-destructive"><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-sm dark:prose-invert max-w-none mb-8">
            <ReactMarkdown>{review.content}</ReactMarkdown>
          </div>

          {/* Comments */}
          <CommentSection reviewId={review.id} />
        </div>
      </article>
    </div>
  );
}