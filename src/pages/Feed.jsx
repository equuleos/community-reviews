import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Rss, Star } from 'lucide-react';
import SEO from '@/components/shared/SEO';

function StarRating({ rating }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`w-3.5 h-3.5 ${i <= rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/20'}`} />
      ))}
    </div>
  );
}

export default function Feed() {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['latest-reviews-feed'],
    queryFn: () => db.entities.Review.filter({ status: 'published' }, '-created_date', 30),
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <SEO
        title="Latest Reviews Feed"
        description="A chronological feed of the most recent published reviews from the Community Reviews community."
        url="/feed"
      />
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Rss className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl">Latest Reviews</h1>
          <p className="text-sm text-muted-foreground">A live feed of the newest reviews, most recent first.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-24 bg-card border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
          <p className="text-muted-foreground">No reviews published yet.</p>
        </div>
      ) : (
        <ol className="space-y-3">
          {reviews.map((review) => (
            <li key={review.id} className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors">
              <Link to={`/review/${review.slug || review.id}`} className="block">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <h2 className="font-medium text-base line-clamp-1">{review.title}</h2>
                  <time className="text-xs text-muted-foreground shrink-0" dateTime={review.created_date}>
                    {new Date(review.created_date).toLocaleDateString()}
                  </time>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{review.content}</p>
                <div className="flex items-center gap-3">
                  <StarRating rating={review.rating} />
                  <span className="text-xs text-muted-foreground">by {review.author_name || 'Anonymous'}</span>
                  {review.category && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{review.category}</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
