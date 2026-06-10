import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import StarRating from './StarRating';
import UserAvatar from './UserAvatar';

const stripMarkdown = (text = '') =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/[*_]{1,3}([^*_\n]+)[*_]{1,3}/g, '$1')
    .replace(/#{1,6}\s+/g, '')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/>\s+/g, '')
    .replace(/\n+/g, ' ')
    .trim();

export default function ReviewCard({ review }) {
  const timeAgo = review.created_date ? formatDistanceToNow(new Date(review.created_date), { addSuffix: true }) : '';

  return (
    <article className="group bg-card rounded-xl border border-border hover:border-primary/20 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 overflow-hidden">
      {/* Image */}
      {review.image_urls?.length > 0 && (
        <Link to={`/review/${review.slug || review.id}`}>
          <div className="aspect-video overflow-hidden">
            <img
              src={review.image_urls[0]}
              alt={review.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        </Link>
      )}

      <div className="p-4 sm:p-5">
        {/* Rating & Category */}
        <div className="flex items-center justify-between mb-2">
          <StarRating rating={review.rating} readonly size="sm" />
          {review.category && (
            <Badge variant="secondary" className="text-[10px]">{review.category}</Badge>
          )}
        </div>

        {/* Title */}
        <Link to={`/review/${review.slug || review.id}`} className="block group-hover:text-primary transition-colors">
          <h3 className="font-heading font-semibold text-base leading-snug line-clamp-2">{review.title}</h3>
        </Link>

        {/* Preview */}
        {review.content && (
          <p className="text-sm text-muted-foreground mt-1.5 line-clamp-3">
            {stripMarkdown(review.content).substring(0, 200)}
          </p>
        )}

        {/* Tags */}
        {review.tags?.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {review.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="outline" className="text-[10px] border-border">{tag}</Badge>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <UserAvatar userId={review.author_id} name={review.author_name} avatar={review.author_avatar} size="xs" />
            <div>
              <p className="text-xs font-medium">{review.author_name || 'Anonymous'}</p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeAgo}
              </p>
            </div>
            {review.is_verified && (
              <CheckCircle className="w-4 h-4 text-primary" />
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" /> {review.likes || 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" /> {review.comment_count || 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}