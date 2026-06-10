import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Shield } from 'lucide-react';
import SEO from '@/components/shared/SEO';
import SafetyDisclaimer from '@/components/shared/SafetyDisclaimer';

function formatMembers(n = 0) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return `${n}`;
}

export default function Communities() {
  const { data: communities = [], isLoading } = useQuery({
    queryKey: ['communities'],
    queryFn: () => db.entities.Community.filter({ status: 'approved' }, '-member_count', 60),
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SEO title="Communities" description="Browse and join fitness, recovery, men's health, and performance communities." url="/communities" />

      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="font-heading font-bold text-2xl">Communities</h1>
          <p className="text-sm text-muted-foreground">Find your people and join the conversation.</p>
        </div>
        <Button asChild><Link to="/create-community"><Plus className="w-4 h-4 mr-2" /> Create Community</Link></Button>
      </div>

      <div className="mb-6"><SafetyDisclaimer compact /></div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-40 bg-card border border-border rounded-xl animate-pulse" />)}
        </div>
      ) : communities.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
          <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground mb-4">No communities yet. Be the first to create one!</p>
          <Button asChild><Link to="/create-community">Create Community</Link></Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {communities.map((c) => (
            <Link key={c.id} to={`/community/${c.slug}`}
              className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors flex flex-col">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 overflow-hidden">
                  {c.icon_url ? <img src={c.icon_url} alt="" className="w-full h-full object-cover" /> : <Users className="w-5 h-5 text-primary" />}
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold truncate">{c.name}</h2>
                  <p className="text-xs text-muted-foreground">{formatMembers(c.member_count)} members</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{c.description}</p>
              {c.category && (
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="text-[11px]">{c.category}</Badge>
                  {c.is_featured && <Badge className="text-[11px] bg-accent/15 text-accent border-0"><Shield className="w-3 h-3 mr-1" /> Featured</Badge>}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
