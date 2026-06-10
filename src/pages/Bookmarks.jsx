import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bookmark, MessageSquare, Star } from 'lucide-react';
import PostCard from '@/components/shared/PostCard';
import ReviewCard from '@/components/shared/ReviewCard';
import SEO from '@/components/shared/SEO';

export default function Bookmarks() {
  const { user } = useAuth();

  const { data: bookmarks = [], isLoading } = useQuery({
    queryKey: ['bookmarks', user?.id],
    queryFn: () => db.entities.Bookmark.filter({ user_id: user?.id }),
    enabled: !!user?.id,
  });

  const postBookmarkIds = bookmarks.filter(b => b.target_type === 'post').map(b => b.target_id);
  const reviewBookmarkIds = bookmarks.filter(b => b.target_type === 'review').map(b => b.target_id);

  const { data: posts = [] } = useQuery({
    queryKey: ['bookmarked-posts', postBookmarkIds],
    queryFn: async () => {
      if (postBookmarkIds.length === 0) return [];
      const results = [];
      for (const id of postBookmarkIds) {
        const r = await db.entities.Post.filter({ id }, '', 1);
        if (r[0]) results.push(r[0]);
      }
      return results;
    },
    enabled: postBookmarkIds.length > 0,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['bookmarked-reviews', reviewBookmarkIds],
    queryFn: async () => {
      if (reviewBookmarkIds.length === 0) return [];
      const results = [];
      for (const id of reviewBookmarkIds) {
        const r = await db.entities.Review.filter({ id }, '', 1);
        if (r[0]) results.push(r[0]);
      }
      return results;
    },
    enabled: reviewBookmarkIds.length > 0,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO title="Bookmarks" noindex />
      <h1 className="font-heading font-bold text-2xl flex items-center gap-2 mb-6">
        <Bookmark className="w-6 h-6" /> Bookmarks
      </h1>

      <Tabs defaultValue="posts">
        <TabsList className="bg-secondary mb-6">
          <TabsTrigger value="posts" className="gap-1.5">
            <MessageSquare className="w-4 h-4" /> Posts ({posts.length})
          </TabsTrigger>
          <TabsTrigger value="reviews" className="gap-1.5">
            <Star className="w-4 h-4" /> Reviews ({reviews.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-3 mt-0">
          {posts.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
              <Bookmark className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">No bookmarked posts</p>
            </div>
          ) : posts.map(post => <PostCard key={post.id} post={post} />)}
        </TabsContent>

        <TabsContent value="reviews" className="mt-0">
          {reviews.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
              <Bookmark className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground">No bookmarked reviews</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map(review => <ReviewCard key={review.id} review={review} />)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}