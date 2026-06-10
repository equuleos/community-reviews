import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Home as HomeIcon, Flame, Clock, TrendingUp, Bookmark, HelpCircle,
  Users, Star, MessageSquare, ArrowRight, Sparkles, PenSquare, ChevronRight,
} from 'lucide-react';
import SEO from '@/components/shared/SEO';
import SafetyDisclaimer from '@/components/shared/SafetyDisclaimer';
import PostCard from '@/components/shared/PostCard';
import { PRIMARY_NAV } from '@/config/forum';
import { useForumConfig } from '@/hooks/useForumConfig';

const NAV_ICONS = { Home: HomeIcon, Flame, Clock, TrendingUp, Bookmark, HelpCircle, Users };

function formatMembers(n) {
  if (typeof n === 'string') return n;
  if (!n) return '0';
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return `${n}`;
}

function SidebarCard({ title, children }) {
  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <h3 className="font-heading font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-3">{title}</h3>
      {children}
    </div>
  );
}

function LeftSidebar() {
  const { categories, goals, tags, bestFor } = useForumConfig();
  const MAIN_CATEGORIES = categories;
  const GOALS = goals;
  const TAGS = tags;
  const BEST_FOR = bestFor;
  return (
    <aside className="hidden lg:block w-60 shrink-0">
      <div className="sticky top-20 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto pb-8 pr-1">
        {/* Primary nav */}
        <SidebarCard title="Menu">
          <nav className="space-y-0.5">
            {PRIMARY_NAV.map(({ label, path, icon }) => {
              const Icon = NAV_ICONS[icon] || HomeIcon;
              return (
                <Link key={label} to={path}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                  <Icon className="w-4 h-4" /> {label}
                </Link>
              );
            })}
          </nav>
        </SidebarCard>

        {/* Categories */}
        <SidebarCard title="Categories">
          <nav className="space-y-0.5">
            {MAIN_CATEGORIES.map(({ label, slug }) => (
              <Link key={slug} to={`/forum?category=${slug}`}
                className="flex items-center justify-between px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors group">
                <span>{label}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </nav>
        </SidebarCard>

        {/* Goals */}
        <SidebarCard title="Goals">
          <nav className="space-y-0.5">
            {GOALS.map((goal) => (
              <Link key={goal} to={`/forum?goal=${encodeURIComponent(goal)}`}
                className="block px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                {goal}
              </Link>
            ))}
          </nav>
        </SidebarCard>

        {/* Tags */}
        <SidebarCard title="Tags">
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((tag) => (
              <Link key={tag} to={`/forum?tag=${encodeURIComponent(tag)}`}>
                <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-[11px] font-normal">
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
        </SidebarCard>

        {/* Best For */}
        <SidebarCard title="Best For">
          <nav className="space-y-0.5">
            {BEST_FOR.map(({ label, slug }) => (
              <Link key={slug} to={`/forum?best=${slug}`}
                className="block px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                {label}
              </Link>
            ))}
          </nav>
        </SidebarCard>
      </div>
    </aside>
  );
}

function RightSidebar() {
  const { popularCommunities, topReviews, popularPosts, newContent } = useForumConfig();
  const TOP_REVIEWS = topReviews;
  const POPULAR_POSTS = popularPosts;
  const NEW_CONTENT = newContent;

  const { data: dbCommunities = [] } = useQuery({
    queryKey: ['popular-communities'],
    queryFn: () => db.entities.Community.filter({ status: 'approved' }, '-member_count', 6),
  });

  const communities = dbCommunities.length > 0
    ? dbCommunities.map((c) => ({ name: c.name, members: formatMembers(c.member_count), slug: c.slug }))
    : popularCommunities;

  return (
    <aside className="hidden xl:block w-80 shrink-0">
      <div className="sticky top-20 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto pb-8 pl-1">
        <SidebarCard title="Popular Communities">
          <div className="space-y-2">
            {communities.map(({ name, members, slug }) => {
              const Row = (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-medium truncate">{name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{members}</span>
                </div>
              );
              return slug
                ? <Link key={name} to={`/community/${slug}`} className="block hover:opacity-80 transition-opacity">{Row}</Link>
                : <div key={name}>{Row}</div>;
            })}
          </div>
          <Button asChild variant="ghost" size="sm" className="w-full mt-3 text-primary">
            <Link to="/communities">See more <ArrowRight className="w-4 h-4 ml-1" /></Link>
          </Button>
        </SidebarCard>

        <SidebarCard title="Top Reviews">
          <div className="space-y-2.5">
            {TOP_REVIEWS.map((title) => (
              <Link key={title} to="/reviews" className="flex items-start gap-2 group">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0 mt-0.5" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors line-clamp-2">{title}</span>
              </Link>
            ))}
          </div>
        </SidebarCard>

        <SidebarCard title="Popular Posts">
          <div className="space-y-2.5">
            {POPULAR_POSTS.map(({ title, comments }) => (
              <Link key={title} to="/forum" className="block group">
                <p className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-2">{title}</p>
                <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MessageSquare className="w-3 h-3" /> {comments} comments
                </span>
              </Link>
            ))}
          </div>
        </SidebarCard>

        <SidebarCard title="New Content">
          <div className="space-y-2">
            {NEW_CONTENT.map((title) => (
              <Link key={title} to="/forum" className="flex items-center gap-2 group">
                <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{title}</span>
              </Link>
            ))}
          </div>
        </SidebarCard>
      </div>
    </aside>
  );
}

function CenterFeed() {
  const { safetyDisclaimer } = useForumConfig();
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['home-feed'],
    queryFn: () => db.entities.Post.filter({ status: 'published' }, '-created_date', 25),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => db.entities.Category.list(),
  });
  const categoryMap = categories.reduce((acc, c) => ({ ...acc, [c.id]: c.name }), {});

  const trending = [...posts].sort(
    (a, b) => ((b.upvotes || 0) - (b.downvotes || 0)) - ((a.upvotes || 0) - (a.downvotes || 0))
  );
  const featured = posts.filter((p) => p.is_featured);

  return (
    <div className="flex-1 min-w-0 max-w-3xl mx-auto w-full space-y-4">
      <SafetyDisclaimer text={safetyDisclaimer} />

      {/* Create post prompt */}
      <div className="flex items-center gap-3 bg-card rounded-xl border border-border p-3">
        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
          <PenSquare className="w-4 h-4 text-primary" />
        </div>
        <Link to="/create-post" className="flex-1 text-sm text-muted-foreground bg-secondary rounded-lg px-4 py-2 hover:bg-secondary/70 transition-colors">
          Share a discussion, question, or review…
        </Link>
        <Button asChild size="sm" className="shrink-0">
          <Link to="/create-post">Create Post</Link>
        </Button>
      </div>

      <Tabs defaultValue="latest" className="w-full">
        <TabsList className="bg-secondary">
          <TabsTrigger value="latest" className="gap-1.5 text-sm"><Clock className="w-4 h-4" /> Latest</TabsTrigger>
          <TabsTrigger value="trending" className="gap-1.5 text-sm"><TrendingUp className="w-4 h-4" /> Trending</TabsTrigger>
          <TabsTrigger value="featured" className="gap-1.5 text-sm"><Sparkles className="w-4 h-4" /> Featured</TabsTrigger>
        </TabsList>

        <TabsContent value="latest" className="space-y-3 mt-4">
          {isLoading ? <FeedSkeleton /> : posts.length === 0 ? <EmptyFeed /> :
            posts.map((p) => <PostCard key={p.id} post={p} categoryName={categoryMap[p.category_id]} />)}
        </TabsContent>
        <TabsContent value="trending" className="space-y-3 mt-4">
          {trending.length === 0 ? <EmptyFeed /> :
            trending.map((p) => <PostCard key={p.id} post={p} categoryName={categoryMap[p.category_id]} />)}
        </TabsContent>
        <TabsContent value="featured" className="space-y-3 mt-4">
          {featured.length === 0 ? <EmptyFeed message="No featured posts yet." /> :
            featured.map((p) => <PostCard key={p.id} post={p} categoryName={categoryMap[p.category_id]} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FeedSkeleton() {
  return Array(5).fill(0).map((_, i) => (
    <div key={i} className="bg-card rounded-xl border border-border p-5 animate-pulse">
      <div className="h-4 bg-muted rounded w-3/4 mb-3" />
      <div className="h-3 bg-muted rounded w-full mb-2" />
      <div className="h-3 bg-muted rounded w-1/2" />
    </div>
  ));
}

function EmptyFeed({ message = 'No posts yet. Be the first to start a discussion!' }) {
  return (
    <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
      <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
      <p className="text-muted-foreground mb-4">{message}</p>
      <Button asChild><Link to="/create-post">Create Post</Link></Button>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SEO
        title="Home"
        description="A community forum for fitness, muscle building, weight loss, recovery, men's health, and performance — education and harm reduction first."
        url="/"
      />
      <div className="max-w-[1600px] mx-auto px-4 py-6 flex gap-6">
        <LeftSidebar />
        <CenterFeed />
        <RightSidebar />
      </div>
    </>
  );
}
