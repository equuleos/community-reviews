import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PenSquare, Search, Star, Filter } from 'lucide-react';
import ReviewCard from '@/components/shared/ReviewCard';
import SEO from '@/components/shared/SEO';

const REVIEW_CATEGORIES = [
  'Products', 'Services', 'Software', 'Hardware', 'Health', 'Finance',
  'Education', 'Travel', 'Food', 'Entertainment', 'Other'
];

export default function Reviews() {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('-created_date');

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews', categoryFilter, sortBy],
    queryFn: () => {
      const filter = { status: 'published' };
      if (categoryFilter !== 'all') filter.category = categoryFilter;
      return db.entities.Review.filter(filter, sortBy, 50);
    },
  });

  const filteredReviews = reviews.filter(r =>
    !searchQuery || r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SEO
        title="Reviews"
        description="Browse honest, community-written reviews with star ratings across every category."
        url="/reviews"
      />
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/5 via-background to-accent/5 rounded-2xl border border-border p-6 sm:p-10 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl flex items-center gap-3">
              <Star className="w-8 h-8 text-amber-400 fill-amber-400" />
              TrustReviews
            </h1>
            <p className="text-muted-foreground mt-2">Authentic reviews from real community members</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right mr-4">
              <p className="text-3xl font-bold">{avgRating}</p>
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`w-3 h-3 ${i <= Math.round(Number(avgRating)) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/20'}`} />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{reviews.length} reviews</p>
            </div>
            <Button asChild className="rounded-full">
              <Link to="/create-review"><PenSquare className="w-4 h-4 mr-2" /> Write Review</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-card"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-40 bg-card">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {REVIEW_CATEGORIES.map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-created_date">Newest</SelectItem>
            <SelectItem value="-rating">Highest Rated</SelectItem>
            <SelectItem value="rating">Lowest Rated</SelectItem>
            <SelectItem value="-likes">Most Liked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reviews Grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-5 animate-pulse">
              <div className="aspect-video bg-muted rounded-lg mb-4" />
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-full mb-1" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
          <Star className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground mb-4">No reviews found</p>
          <Button asChild><Link to="/create-review">Write the first review</Link></Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
}