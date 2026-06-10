import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Shield, Users, MessageSquare, Star, Flag, BarChart3, CheckCircle, XCircle, Plus,
  Building2, Trash2, Sparkles, EyeOff
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import SEO from '@/components/shared/SEO';
import { Loader2, Save as SaveIcon, Settings as SettingsIcon } from 'lucide-react';
import { FORUM_CONFIG_KEY, DEFAULT_FORUM_TEXT } from '@/hooks/useForumConfig';

const SITE_CONTENT_KEY = 'site_content';

const DEFAULT_SITE_CONTENT = {
  site_name: 'Community Reviews',
  logo_text: 'CR',
  nav_items: 'Home:/\nForum:/forum\nReviews:/reviews\nSurveys:/surveys',
  hero_heading: 'Honest reviews. Real discussions.',
  hero_subtext: 'Join a community that shares your interests — read and write reviews, take part in surveys, and discuss what matters to you.',
  hero_cta_text: 'Get started',
  footer_text: '© ' + new Date().getFullYear() + ' Community Reviews. All rights reserved.',
  footer_links: 'About:/about\nPrivacy Policy:/privacy\nTerms of Service:/terms\nContact:/contact',
};

function StatsCard({ title, value, icon: Icon, trend }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="font-heading font-bold text-2xl mt-1">{value}</p>
            {trend && <p className="text-xs text-green-600 mt-1">{trend}</p>}
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CategoryManager() {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '', color: '#6366f1', icon: '' });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => db.entities.Category.list('sort_order', 50),
  });

  const createMutation = useMutation({
    mutationFn: (data) => db.entities.Category.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setShowDialog(false);
      setForm({ name: '', slug: '', description: '', color: '#6366f1', icon: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => db.entities.Category.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold">Categories</h3>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="w-4 h-4 mr-2" /> Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Category</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm(prev => ({
                  ...prev, name: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                }))} />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Input type="color" value={form.color} onChange={(e) => setForm(prev => ({ ...prev, color: e.target.value }))} className="w-20 h-10" />
              </div>
              <Button onClick={() => createMutation.mutate(form)} disabled={!form.name || createMutation.isPending} className="w-full">
                Create Category
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Posts</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map(cat => (
            <TableRow key={cat.id}>
              <TableCell className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                {cat.name}
              </TableCell>
              <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
              <TableCell>{cat.post_count || 0}</TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate(cat.id)}>
                  <XCircle className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ModerationQueue() {
  const queryClient = useQueryClient();
  const { data: reports = [] } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => db.entities.Report.filter({ status: 'pending' }, '-created_date', 50),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, status }) => db.entities.Report.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-reports'] }),
  });

  const statusColors = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    reviewed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    resolved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    dismissed: 'bg-secondary text-secondary-foreground',
  };

  return (
    <div>
      <h3 className="font-heading font-semibold mb-4">Reports ({reports.length})</h3>
      {reports.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-dashed border-border">
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
          <p>No pending reports</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(report => (
            <Card key={report.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={statusColors[report.status]}>{report.status}</Badge>
                      <Badge variant="outline">{report.target_type}</Badge>
                      <Badge variant="outline">{report.reason}</Badge>
                    </div>
                    <p className="text-sm">Reported by: {report.reporter_name}</p>
                    {report.details && <p className="text-sm text-muted-foreground mt-1">{report.details}</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => resolveMutation.mutate({ id: report.id, status: 'resolved' })}>
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => resolveMutation.mutate({ id: report.id, status: 'dismissed' })}>
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function UserManagement() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => db.entities.User.list('-created_date', 100),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }) => db.entities.User.update(id, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const toggleBanMutation = useMutation({
    mutationFn: ({ id, is_banned }) => db.entities.User.update(id, { is_banned }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const ROLES = ['member', 'verified_member', 'moderator', 'admin'];

  const roleColors = {
    admin: 'bg-destructive/10 text-destructive',
    moderator: 'bg-primary/10 text-primary',
    verified_member: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    member: 'bg-secondary text-secondary-foreground',
    guest: 'bg-muted text-muted-foreground',
  };

  return (
    <div>
      <h3 className="font-heading font-semibold mb-4">Users ({users.length})</h3>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(u => (
            <TableRow key={u.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-sm">{u.full_name || u.username || 'User'}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
              </TableCell>
              <TableCell>
                <select
                  value={u.role || 'member'}
                  disabled={u.id === currentUser?.id}
                  onChange={(e) => updateRoleMutation.mutate({ id: u.id, role: e.target.value })}
                  className="text-xs rounded border border-input bg-background px-2 py-1"
                >
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {u.created_date ? format(new Date(u.created_date), 'MMM d, yyyy') : '—'}
              </TableCell>
              <TableCell>
                {u.is_banned ? (
                  <Badge className="bg-destructive/10 text-destructive">Banned</Badge>
                ) : (
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                {u.id !== currentUser?.id && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className={u.is_banned ? 'text-green-600' : 'text-destructive'}
                    onClick={() => toggleBanMutation.mutate({ id: u.id, is_banned: !u.is_banned })}
                  >
                    {u.is_banned ? 'Unban' : 'Ban'}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SiteContentManager() {
  const queryClient = useQueryClient();

  const { data: setting, isLoading } = useQuery({
    queryKey: ['site-settings', SITE_CONTENT_KEY],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: SITE_CONTENT_KEY }, '', 1);
      return rows[0] || null;
    },
  });

  const [form, setForm] = useState(DEFAULT_SITE_CONTENT);
  const [hydrated, setHydrated] = useState(false);

  React.useEffect(() => {
    if (setting?.value && !hydrated) {
      setForm({ ...DEFAULT_SITE_CONTENT, ...setting.value });
      setHydrated(true);
    }
  }, [setting, hydrated]);

  const saveMutation = useMutation({
    mutationFn: async (value) => {
      if (setting?.id) {
        return db.entities.SiteSetting.update(setting.id, { value });
      }
      return db.entities.SiteSetting.create({ key: SITE_CONTENT_KEY, value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
    },
  });

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Loading site content…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Edit the text and links shown across the homepage, header, and footer. Changes apply
        site-wide as soon as you save.
      </p>

      <Card>
        <CardHeader><CardTitle className="text-base">Header & Navigation</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Site name</Label>
            <Input value={form.site_name} onChange={update('site_name')} />
          </div>
          <div className="space-y-2">
            <Label>Logo text / initials</Label>
            <Input value={form.logo_text} onChange={update('logo_text')} />
          </div>
          <div className="space-y-2">
            <Label>Navigation links (one per line, format: Label:/path)</Label>
            <Textarea rows={4} value={form.nav_items} onChange={update('nav_items')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Homepage Hero</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Heading</Label>
            <Input value={form.hero_heading} onChange={update('hero_heading')} />
          </div>
          <div className="space-y-2">
            <Label>Subtext</Label>
            <Textarea rows={3} value={form.hero_subtext} onChange={update('hero_subtext')} />
          </div>
          <div className="space-y-2">
            <Label>Call-to-action button text</Label>
            <Input value={form.hero_cta_text} onChange={update('hero_cta_text')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Footer</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Copyright / footer text</Label>
            <Input value={form.footer_text} onChange={update('footer_text')} />
          </div>
          <div className="space-y-2">
            <Label>Footer links (one per line, format: Label:/path)</Label>
            <Textarea rows={4} value={form.footer_links} onChange={update('footer_links')} />
          </div>
        </CardContent>
      </Card>

      <Button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending} className="rounded-full">
        {saveMutation.isPending ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</>
        ) : (
          <><SaveIcon className="w-4 h-4 mr-2" /> Save changes</>
        )}
      </Button>
      {saveMutation.isSuccess && (
        <p className="text-sm text-green-600">Saved! The site will reflect these changes immediately.</p>
      )}
    </div>
  );
}

function ForumConfigManager() {
  const queryClient = useQueryClient();
  const { data: saved } = useQuery({
    queryKey: ['forum-config'],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: FORUM_CONFIG_KEY }, '', 1);
      return rows[0] ? { id: rows[0].id, value: rows[0].value } : null;
    },
  });

  const [text, setText] = useState(null);
  const current = text ?? { ...DEFAULT_FORUM_TEXT, ...(saved?.value || {}) };
  const set = (key, val) => setText({ ...current, [key]: val });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: FORUM_CONFIG_KEY }, '', 1);
      if (rows[0]) return db.entities.SiteSetting.update(rows[0].id, { value: current });
      return db.entities.SiteSetting.create({ key: FORUM_CONFIG_KEY, value: current });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['forum-config'] }),
  });

  const FIELDS = [
    { key: 'categories', label: 'Categories (one per line)', rows: 9 },
    { key: 'goals', label: 'Goals (one per line)', rows: 5 },
    { key: 'tags', label: 'Tags (one per line)', rows: 7 },
    { key: 'best_for', label: 'Best For filters (one per line)', rows: 6 },
    { key: 'safety_disclaimer', label: 'Safety disclaimer text', rows: 3 },
    { key: 'popular_communities', label: 'Popular Communities widget (Name | members)', rows: 6 },
    { key: 'top_reviews', label: 'Top Reviews widget (one per line)', rows: 4 },
    { key: 'popular_posts', label: 'Popular Posts widget (Title | comment count)', rows: 4 },
    { key: 'new_content', label: 'New Content widget (one per line)', rows: 4 },
  ];

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" /> Forum Layout</CardTitle></CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-muted-foreground">
          Edit the homepage sidebars and widgets. Changes apply site-wide immediately after saving.
        </p>
        <div className="grid md:grid-cols-2 gap-5">
          {FIELDS.map((f) => (
            <div key={f.key} className="space-y-2">
              <Label>{f.label}</Label>
              <Textarea rows={f.rows} value={current[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className="font-mono text-xs" />
            </div>
          ))}
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</> : <><SaveIcon className="w-4 h-4 mr-2" /> Save changes</>}
        </Button>
        {saveMutation.isSuccess && <p className="text-sm text-green-600">Saved! Refresh the homepage to see the changes.</p>}
      </CardContent>
    </Card>
  );
}

function PostModeration() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('pending');

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['admin-posts', filter],
    queryFn: () => filter === 'all'
      ? db.entities.Post.list('-created_date', 200)
      : db.entities.Post.filter({ status: filter }, '-created_date', 200),
  });

  const { data: modSettings } = useQuery({
    queryKey: ['moderation-setting'],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: 'moderation' }, '', 1);
      return rows[0] ? { id: rows[0].id, ...rows[0].value } : { require_post_approval: false };
    },
  });

  const toggleApproval = useMutation({
    mutationFn: async (value) => {
      const rows = await db.entities.SiteSetting.filter({ key: 'moderation' }, '', 1);
      if (rows[0]) return db.entities.SiteSetting.update(rows[0].id, { value: { require_post_approval: value } });
      return db.entities.SiteSetting.create({ key: 'moderation', value: { require_post_approval: value } });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['moderation-setting'] }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => db.entities.Post.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-posts'] }),
  });
  const deletePost = useMutation({
    mutationFn: (id) => db.entities.Post.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-posts'] }),
  });

  const statusColor = {
    published: 'bg-green-500/15 text-green-500',
    pending: 'bg-amber-500/15 text-amber-500',
    rejected: 'bg-destructive/15 text-destructive',
    hidden: 'bg-muted text-muted-foreground',
    draft: 'bg-blue-500/15 text-blue-500',
  };
  const FILTERS = ['pending', 'published', 'rejected', 'hidden', 'all'];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Post Moderation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Approval toggle */}
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <p className="font-medium text-sm">Require approval before posts go live</p>
            <p className="text-xs text-muted-foreground">When on, new posts from non-staff enter the Pending queue.</p>
          </div>
          <Button
            variant={modSettings?.require_post_approval ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleApproval.mutate(!modSettings?.require_post_approval)}
          >
            {modSettings?.require_post_approval ? 'On' : 'Off'}
          </Button>
        </div>

        {/* Status filter */}
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? 'default' : 'outline'} onClick={() => setFilter(f)} className="capitalize">
              {f}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading…</p>
        ) : posts.length === 0 ? (
          <p className="text-muted-foreground text-sm py-6 text-center">No {filter === 'all' ? '' : filter} posts.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium max-w-xs truncate">{p.title}</TableCell>
                  <TableCell className="text-muted-foreground">{p.author_name || '—'}</TableCell>
                  <TableCell><Badge className={statusColor[p.status] || ''}>{p.status}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    {p.status !== 'published' && (
                      <Button size="sm" variant="ghost" title="Approve / publish" onClick={() => updateStatus.mutate({ id: p.id, status: 'published' })}>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </Button>
                    )}
                    {p.status !== 'rejected' && (
                      <Button size="sm" variant="ghost" title="Reject" onClick={() => updateStatus.mutate({ id: p.id, status: 'rejected' })}>
                        <XCircle className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                    {p.status !== 'hidden' && (
                      <Button size="sm" variant="ghost" title="Hide" onClick={() => updateStatus.mutate({ id: p.id, status: 'hidden' })}>
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" title="Delete" onClick={() => { if (confirm('Delete this post?')) deletePost.mutate(p.id); }}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function CommunityManager() {
  const queryClient = useQueryClient();
  const { data: communities = [], isLoading } = useQuery({
    queryKey: ['admin-communities'],
    queryFn: () => db.entities.Community.list('-created_date', 200),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }) => db.entities.Community.update(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-communities'] }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => db.entities.Community.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-communities'] }),
  });

  const statusColor = {
    approved: 'bg-green-500/15 text-green-500',
    pending: 'bg-amber-500/15 text-amber-500',
    rejected: 'bg-destructive/15 text-destructive',
    removed: 'bg-muted text-muted-foreground',
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5" /> Communities</CardTitle></CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground text-sm">Loading…</p>
        ) : communities.length === 0 ? (
          <p className="text-muted-foreground text-sm">No communities yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {communities.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.category || '—'}</TableCell>
                  <TableCell>{c.member_count || 0}</TableCell>
                  <TableCell><Badge className={statusColor[c.status] || ''}>{c.status}</Badge></TableCell>
                  <TableCell className="text-right space-x-1">
                    {c.status !== 'approved' && (
                      <Button size="sm" variant="ghost" title="Approve" onClick={() => updateMutation.mutate({ id: c.id, patch: { status: 'approved' } })}>
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </Button>
                    )}
                    {c.status === 'pending' && (
                      <Button size="sm" variant="ghost" title="Reject" onClick={() => updateMutation.mutate({ id: c.id, patch: { status: 'rejected' } })}>
                        <XCircle className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" title={c.is_featured ? 'Unfeature' : 'Feature'} onClick={() => updateMutation.mutate({ id: c.id, patch: { is_featured: !c.is_featured } })}>
                      <Sparkles className={`w-4 h-4 ${c.is_featured ? 'text-accent' : 'text-muted-foreground'}`} />
                    </Button>
                    <Button size="sm" variant="ghost" title="Delete" onClick={() => { if (confirm(`Delete "${c.name}"?`)) deleteMutation.mutate(c.id); }}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: users = [] } = useQuery({ queryKey: ['stats-users'], queryFn: () => db.entities.User.list() });
  const { data: posts = [] } = useQuery({ queryKey: ['stats-posts'], queryFn: () => db.entities.Post.list() });
  const { data: reviews = [] } = useQuery({ queryKey: ['stats-reviews'], queryFn: () => db.entities.Review.list() });
  const { data: reports = [] } = useQuery({ queryKey: ['stats-reports'], queryFn: () => db.entities.Report.filter({ status: 'pending' }) });

  if (user?.role !== 'admin' && user?.role !== 'moderator') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Shield className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-muted-foreground mb-4">You need admin or moderator permissions.</p>
        <Button onClick={() => navigate('/')}>Go Home</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <SEO title="Admin Dashboard" noindex />
      <h1 className="font-heading font-bold text-2xl flex items-center gap-2 mb-8">
        <Shield className="w-6 h-6 text-primary" /> Admin Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Users" value={users.length} icon={Users} />
        <StatsCard title="Total Posts" value={posts.length} icon={MessageSquare} />
        <StatsCard title="Total Reviews" value={reviews.length} icon={Star} />
        <StatsCard title="Pending Reports" value={reports.length} icon={Flag} />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="moderation">
        <TabsList className="bg-secondary mb-6">
          <TabsTrigger value="moderation"><Flag className="w-4 h-4 mr-2" /> Reports</TabsTrigger>
          <TabsTrigger value="posts"><MessageSquare className="w-4 h-4 mr-2" /> Posts</TabsTrigger>
          <TabsTrigger value="users"><Users className="w-4 h-4 mr-2" /> Users</TabsTrigger>
          <TabsTrigger value="categories"><BarChart3 className="w-4 h-4 mr-2" /> Categories</TabsTrigger>
          <TabsTrigger value="communities"><Building2 className="w-4 h-4 mr-2" /> Communities</TabsTrigger>
          {user?.role === 'admin' && (
            <TabsTrigger value="site-content"><SettingsIcon className="w-4 h-4 mr-2" /> Site Content</TabsTrigger>
          )}
          {user?.role === 'admin' && (
            <TabsTrigger value="forum-layout"><BarChart3 className="w-4 h-4 mr-2" /> Forum Layout</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="moderation" className="mt-0">
          <ModerationQueue />
        </TabsContent>

        <TabsContent value="posts" className="mt-0">
          <PostModeration />
        </TabsContent>

        <TabsContent value="users" className="mt-0">
          <UserManagement />
        </TabsContent>

        <TabsContent value="categories" className="mt-0">
          <CategoryManager />
        </TabsContent>

        <TabsContent value="communities" className="mt-0">
          <CommunityManager />
        </TabsContent>

        {user?.role === 'admin' && (
          <TabsContent value="site-content" className="mt-0">
            <SiteContentManager />
          </TabsContent>
        )}
        {user?.role === 'admin' && (
          <TabsContent value="forum-layout" className="mt-0">
            <ForumConfigManager />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}