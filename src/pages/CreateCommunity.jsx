import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import SEO from '@/components/shared/SEO';
import SafetyDisclaimer from '@/components/shared/SafetyDisclaimer';
import { checkContent } from '@/lib/contentFilter';
import { MAIN_CATEGORIES } from '@/config/forum';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function CreateCommunity() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', description: '', category: MAIN_CATEGORIES[0].label, rules: '' });

  const createMutation = useMutation({
    mutationFn: async () => {
      const community = await db.entities.Community.create({
        name: form.name,
        slug: slugify(form.name),
        description: form.description,
        category: form.category,
        rules: form.rules,
        owner_id: user.id,
        moderator_ids: [user.id],
        status: 'approved',
      });
      // auto-join the creator as owner
      await db.entities.CommunityMember.create({
        community_id: community.id,
        user_id: user.id,
        role: 'owner',
      });
      return community;
    },
    onSuccess: (community) => {
      toast.success('Community created!');
      navigate(`/community/${community.slug}`);
    },
    onError: (e) => toast.error('Could not create community', { description: e.message }),
  });

  const handleSubmit = () => {
    const check = checkContent(`${form.name}\n${form.description}\n${form.rules}`);
    if (!check.ok) { toast.error('Cannot submit', { description: check.reason }); return; }
    if (!form.name.trim()) { toast.error('Please enter a community name'); return; }
    createMutation.mutate();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <SEO title="Create Community" noindex />
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <Card>
        <CardHeader><CardTitle>Create a Community</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <SafetyDisclaimer compact />

          <div className="space-y-2">
            <Label>Community name</Label>
            <Input value={form.name} maxLength={50}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Beginner Strength Training" />
            {form.name && <p className="text-xs text-muted-foreground">URL: /community/{slugify(form.name)}</p>}
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description} rows={3}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="What is this community about?" />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              {MAIN_CATEGORIES.map((c) => <option key={c.slug} value={c.label}>{c.label}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Community rules (optional)</Label>
            <Textarea value={form.rules} rows={4}
              onChange={(e) => setForm((p) => ({ ...p, rules: e.target.value }))}
              placeholder="1. Be respectful&#10;2. No medical dosing advice&#10;3. Keep it educational" />
          </div>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!form.name || createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create Community'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
