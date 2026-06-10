import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PenSquare, Filter, MessageSquare } from 'lucide-react';
import PostCard from '@/components/shared/PostCard';
import SEO from '@/components/shared/SEO';

export default function Forum() {
  const [searchParams] = useSearchParams();
  const categoryFilter = searchParams.get('category');
  const [sortBy, setSortBy] = useState('-created_date');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => db.entities.Category.list(),
  });

  // Resolve URL param to a real category — handles both UUID and slug inputs
  // (Home sidebar links use slugs; Forum sidebar links use UUIDs)
  const activeCategory = categoryFilter
    ? categories.find(c => c.id === categoryFilter || c.slug === categoryFilter)
    : null;

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['forum-posts', activeCategory?.id ?? categoryFilter, sortBy],
    queryFn: () => {
      const filter = { status: 'published' };
      if (activeCategory?.id) filter.category_id = activeCategory.id;
      return db.entities.Post.filter(filter, sortBy, 50);
    },
  });

  const categoryMap = categories.reduce((acc, c) => ({ ...acc, [c.id]: c.name }), {});

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SEO
        title="Forum"
        description="Join community discussions, ask questions, and share your perspective with others."
        url="/forum"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">
            {activeCategory ? activeCategory.name : 'Community Forum'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {activeCategory ? activeCategory.description : 'Join the conversation and share your knowledge'}
          </p>
        </div>
        <Button asChild className="rounded-full shrink-0">
          <Link to="/create-post"><PenSquare className="w-4 h-4 mr-2" /> New Post</Link>
        </Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Categories Sidebar */}
        <aside className="lg:col-span-1 order-2 lg:order-1">
          <div className="bg-card rounded-xl border border-border p-4 sticky top-20">
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Categories</h3>
            <nav className="space-y-0.5">
              <Link
                to="/forum"
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  !categoryFilter ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-secondary text-muted-foreground'
                }`}
              >
                <span>All Posts</span>
                <span className="text-xs">{posts.length}</span>
              </Link>
              {categories.filter(c => !c.parent_id).map(cat => (
                <Link
                  key={cat.id}
                  to={`/forum?category=${cat.id}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    categoryFilter === cat.id ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-secondary text-muted-foreground'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color || 'hsl(var(--primary))' }} />
                    {cat.name}
                  </span>
                  <span className="text-xs">{cat.post_count || 0}</span>
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Posts */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          {/* Sort */}
          <div className="flex items-center gap-3 mb-4">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 h-9 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-created_date">Newest</SelectItem>
                <SelectItem value="created_date">Oldest</SelectItem>
                <SelectItem value="-upvotes">Most Upvoted</SelectItem>
                <SelectItem value="-comment_count">Most Discussed</SelectItem>
                <SelectItem value="-view_count">Most Viewed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Post List */}
          <div className="space-y-3">
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-border p-5 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-3 bg-muted rounded w-full mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              ))
            ) : posts.length === 0 ? (
              <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
                <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground mb-4">No posts in this category yet</p>
                <Button asChild><Link to="/create-post">Create the first post</Link></Button>
              </div>
            ) : (
              posts.map(post => (
                <PostCard key={post.id} post={post} categoryName={categoryMap[post.category_id]} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}