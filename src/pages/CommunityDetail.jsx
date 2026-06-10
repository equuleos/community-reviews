import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, UserCheck, Shield, ArrowLeft, MessageSquare } from 'lucide-react';
import SEO from '@/components/shared/SEO';
import SafetyDisclaimer from '@/components/shared/SafetyDisclaimer';
import PostCard from '@/components/shared/PostCard';

function formatMembers(n = 0) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return `${n}`;
}

export default function CommunityDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: communities = [], isLoading } = useQuery({
    queryKey: ['community', slug],
    queryFn: () => db.entities.Community.filter({ slug }, '', 1),
  });
  const community = communities[0];

  const { data: memberships = [] } = useQuery({
    queryKey: ['community-membership', community?.id, user?.id],
    queryFn: () => db.entities.CommunityMember.filter({ community_id: community.id, user_id: user.id }, '', 1),
    enabled: !!community?.id && !!user?.id,
  });
  const membership = memberships[0];
  const isMember = !!membership;

  const { data: posts = [] } = useQuery({
    queryKey: ['community-posts', community?.id],
    queryFn: () => db.entities.Post.filter({ community_id: community.id, status: 'published' }, '-created_date', 25),
    enabled: !!community?.id,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (isMember) {
        await db.entities.CommunityMember.delete(membership.id);
      } else {
        await db.entities.CommunityMember.create({ community_id: community.id, user_id: user.id, role: 'member' });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-membership'] });
      queryClient.invalidateQueries({ queryKey: ['community', slug] });
    },
    onError: (e) => toast.error('Action failed', { description: e.message }),
  });

  if (isLoading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-muted-foreground">Loading…</div>;
  }
  if (!community) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground mb-4">Community not found.</p>
        <Button asChild><Link to="/communities">Browse communities</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <SEO title={community.name} description={community.description} url={`/community/${community.slug}`} />
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      {/* Banner + header */}
      <div className="rounded-2xl overflow-hidden border border-border mb-6">
        <div className="h-32 bg-gradient-to-br from-primary/30 to-accent/20">
          {community.banner_url && <img src={community.banner_url} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="bg-card p-5 flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center -mt-12 border-4 border-card overflow-hidden shrink-0">
              {community.icon_url ? <img src={community.icon_url} alt="" className="w-full h-full object-cover" /> : <Users className="w-7 h-7 text-primary" />}
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl">{community.name}</h1>
              <p className="text-sm text-muted-foreground flex items-center gap-3 mt-0.5">
                <span>{formatMembers(community.member_count)} members</span>
                {community.category && <Badge variant="secondary" className="text-[11px]">{community.category}</Badge>}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {user && (
              <Button variant={isMember ? 'outline' : 'default'} onClick={() => joinMutation.mutate()} disabled={joinMutation.isPending}>
                {isMember ? <><UserCheck className="w-4 h-4 mr-2" /> Joined</> : <><Plus className="w-4 h-4 mr-2" /> Join</>}
              </Button>
            )}
            <Button asChild variant="secondary"><Link to="/create-post"><MessageSquare className="w-4 h-4 mr-2" /> Post</Link></Button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Feed */}
        <div className="md:col-span-2 space-y-3">
          <SafetyDisclaimer compact />
          {posts.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground mb-3">No posts in this community yet.</p>
              <Button asChild><Link to="/create-post">Create the first post</Link></Button>
            </div>
          ) : posts.map((p) => <PostCard key={p.id} post={p} categoryName={community.category} />)}
        </div>

        {/* About / rules */}
        <aside className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-sm mb-2">About</h3>
            <p className="text-sm text-muted-foreground">{community.description || 'No description yet.'}</p>
          </div>
          {community.rules && (
            <div className="bg-card border border-border rounded-xl p-4">
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-1.5"><Shield className="w-4 h-4" /> Rules</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-line">{community.rules}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
