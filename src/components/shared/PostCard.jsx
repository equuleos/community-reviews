import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Eye, Clock, Pin, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import VoteButtons from './VoteButtons';
import UserAvatar from './UserAvatar';
import { cn } from '@/lib/utils';

const stripMarkdown = (text = '') =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')       // [link text](url) → link text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')           // images
    .replace(/[*_]{1,3}([^*_\n]+)[*_]{1,3}/g, '$1') // bold/italic
    .replace(/#{1,6}\s+/g, '')                       // headings
    .replace(/`{1,3}[^`]*`{1,3}/g, '')              // code
    .replace(/>\s+/g, '')                            // blockquotes
    .replace(/\n+/g, ' ')
    .trim();

export default function PostCard({ post, categoryName }) {
  const timeAgo = post.created_date ? formatDistanceToNow(new Date(post.created_date), { addSuffix: true }) : '';

  return (
    <article className={cn(
      "group bg-card rounded-xl border border-border hover:border-primary/20 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5",
      post.is_pinned && "border-primary/30 bg-primary/[0.02]"
    )}>
      <div className="p-4 sm:p-5">
        <div className="flex gap-3">
          {/* Vote */}
          <div className="hidden sm:block pt-1">
            <VoteButtons
              targetId={post.id}
              targetType="post"
              upvotes={post.upvotes}
              downvotes={post.downvotes}
              vertical
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Meta */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {post.is_pinned && (
                <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-0">
                  <Pin className="w-3 h-3 mr-1" /> Pinned
                </Badge>
              )}
              {post.is_featured && (
                <Badge variant="secondary" className="text-[10px] bg-accent/10 text-accent border-0">
                  <Sparkles className="w-3 h-3 mr-1" /> Featured
                </Badge>
              )}
              {categoryName && (
                <Badge variant="secondary" className="text-[10px]">
                  {categoryName}
                </Badge>
              )}
              {post.tags?.slice(0, 3).map(tag => (
                <Badge key={tag} variant="outline" className="text-[10px] border-border">
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Title */}
            <Link to={`/post/${post.id}`} className="block group-hover:text-primary transition-colors">
              <h3 className="font-heading font-semibold text-base sm:text-lg leading-snug line-clamp-2">
                {post.title}
              </h3>
            </Link>

            {/* Preview */}
            {post.content && (
              <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">
                {stripMarkdown(post.content).substring(0, 200)}
              </p>
            )}

            {/* Image preview */}
            {post.image_urls?.length > 0 && (
              <div className="mt-3 flex gap-2 overflow-hidden">
                {post.image_urls.slice(0, 3).map((url, i) => (
                  <div key={i} className="w-20 h-20 rounded-lg overflow-hidden bg-muted">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <UserAvatar
                userId={post.author_id}
                name={post.author_name}
                avatar={post.author_avatar}
                size="xs"
              />
              <span className="font-medium text-foreground/80">{post.author_name || 'Anonymous'}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeAgo}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" /> {post.comment_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" /> {post.view_count || 0}
              </span>

              {/* Mobile vote */}
              <div className="sm:hidden ml-auto">
                <VoteButtons targetId={post.id} targetType="post" upvotes={post.upvotes} downvotes={post.downvotes} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}