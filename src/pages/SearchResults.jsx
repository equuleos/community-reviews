import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Search, MessageSquare, Star, Users } from 'lucide-react';
import PostCard from '@/components/shared/PostCard';
import ReviewCard from '@/components/shared/ReviewCard';
import UserAvatar from '@/components/shared/UserAvatar';
import { Link } from 'react-router-dom';
import SEO from '@/components/shared/SEO';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(query);

  const { data: posts = [] } = useQuery({
    queryKey: ['search-posts', query],
    queryFn: () => db.entities.Post.filter({ status: 'published' }, '-created_date', 50),
    enabled: !!query,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['search-reviews', query],
    queryFn: () => db.entities.Review.filter({ status: 'published' }, '-created_date', 50),
    enabled: !!query,
  });

  const { data: users = [] } = useQuery({
    queryKey: ['search-users', query],
    queryFn: () => db.entities.User.list('-created_date', 50),
    enabled: !!query,
  });

  const lq = query.toLowerCase();
  const filteredPosts = posts.filter(p => p.title?.toLowerCase().includes(lq) || p.content?.toLowerCase().includes(lq));
  const filteredReviews = reviews.filter(r => r.title?.toLowerCase().includes(lq) || r.content?.toLowerCase().includes(lq));
  const filteredUsers = users.filter(u => u.full_name?.toLowerCase().includes(lq) || u.username?.toLowerCase().includes(lq));

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO title="Search results" noindex />
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search posts, reviews, users..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-12 h-12 text-lg bg-card"
          />
        </div>
      </form>

      {query && (
        <>
          <p className="text-sm text-muted-foreground mb-6">
            {filteredPosts.length + filteredReviews.length + filteredUsers.length} results for "{query}"
          </p>

          <Tabs defaultValue="posts">
            <TabsList className="bg-secondary mb-6">
              <TabsTrigger value="posts" className="gap-1.5">
                <MessageSquare className="w-4 h-4" /> Posts ({filteredPosts.length})
              </TabsTrigger>
              <TabsTrigger value="reviews" className="gap-1.5">
                <Star className="w-4 h-4" /> Reviews ({filteredReviews.length})
              </TabsTrigger>
              <TabsTrigger value="users" className="gap-1.5">
                <Users className="w-4 h-4" /> Users ({filteredUsers.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="space-y-3 mt-0">
              {filteredPosts.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground">No posts found</p>
              ) : filteredPosts.map(post => <PostCard key={post.id} post={post} />)}
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
              {filteredReviews.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground">No reviews found</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {filteredReviews.map(review => <ReviewCard key={review.id} review={review} />)}
                </div>
              )}
            </TabsContent>

            <TabsContent value="users" className="mt-0">
              {filteredUsers.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground">No users found</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredUsers.map(u => (
                    <Link key={u.id} to={`/profile/${u.id}`} className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border hover:border-primary/20 transition-all">
                      <UserAvatar userId={u.id} name={u.full_name || u.username} avatar={u.avatar_url} size="md" clickable={false} />
                      <div>
                        <p className="font-medium">{u.full_name || u.username}</p>
                        {u.username && <p className="text-xs text-muted-foreground">@{u.username}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}