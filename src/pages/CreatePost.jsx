import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { toast } from 'sonner';
import { checkContent } from '@/lib/contentFilter';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Image, X, Send } from 'lucide-react';
import RichTextArea from '@/components/shared/RichTextArea';

export default function CreatePost() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    content: '',
    category_id: '',
    tags: [],
    image_urls: [],
    is_pinned: false,
    is_featured: false,
  });
  const [tagInput, setTagInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => db.entities.Category.list(),
  });

  const { data: modSettings } = useQuery({
    queryKey: ['moderation-setting'],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: 'moderation' }, '', 1);
      return rows[0]?.value || {};
    },
  });
  const requireApproval = !!modSettings?.require_post_approval;
  const isStaff = user?.role === 'admin' || user?.role === 'moderator';

  const createMutation = useMutation({
    mutationFn: (data) => db.entities.Post.create(data),
    onSuccess: (post) => {
      if (post.status === 'pending') {
        toast.success('Submitted for review', { description: 'Your post will appear once a moderator approves it.' });
        navigate('/');
      } else {
        navigate(`/post/${post.id}`);
      }
    },
    onError: (err) => toast.error('Failed to create post', { description: err.message }),
  });

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    const urls = [];
    try {
      for (const file of files) {
        const { file_url } = await db.integrations.Core.UploadFile({ file });
        urls.push(file_url);
      }
      if (urls.length) {
        setForm(prev => ({ ...prev, image_urls: [...prev.image_urls, ...urls] }));
        toast.success(`Uploaded ${urls.length} image${urls.length > 1 ? 's' : ''}`);
      }
    } catch (err) {
      toast.error('Image upload failed', { description: err.message });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag) && form.tags.length < 5) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const removeImage = (index) => {
    setForm(prev => ({ ...prev, image_urls: prev.image_urls.filter((_, i) => i !== index) }));
  };

  const handleSubmit = (status = 'published') => {
    if (status === 'published') {
      const check = checkContent(`${form.title}\n${form.content}`);
      if (!check.ok) {
        toast.error('Cannot submit', { description: check.reason });
        return;
      }
    }
    // If approval is required and the author isn't staff, route published posts to the review queue.
    const effectiveStatus = status === 'published' && requireApproval && !isStaff ? 'pending' : status;
    const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    createMutation.mutate({
      ...form,
      category_id: form.category_id || null,
      slug,
      status: effectiveStatus,
      author_id: user.id,
      author_name: user.full_name || user.username || 'Anonymous',
      author_avatar: user.avatar_url || '',
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-2xl">Create New Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              placeholder="What's on your mind?"
              value={form.title}
              onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
              className="text-lg font-medium"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category_id} onValueChange={(v) => setForm(prev => ({ ...prev, category_id: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label>Content</Label>
            <RichTextArea
              value={form.content}
              onChange={(v) => setForm(prev => ({ ...prev, content: v }))}
              placeholder="Share your thoughts, experiences, or questions… Use **bold**, *italic*, and [links](https://…)"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags (up to 5)</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" onClick={addTag}>Add</Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-2">
                {form.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button onClick={() => removeTag(tag)}><X className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Images</Label>
            <div className="flex flex-wrap gap-3">
              {form.image_urls.map((url, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden bg-muted group">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex items-center justify-center cursor-pointer transition-colors">
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Image className="w-6 h-6 text-muted-foreground" />
                )}
              </label>
            </div>
          </div>

          {/* Admin Options */}
          {(user?.role === 'admin' || user?.role === 'moderator') && (
            <div className="flex gap-6 p-4 bg-secondary rounded-lg">
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={form.is_pinned} onCheckedChange={(v) => setForm(prev => ({ ...prev, is_pinned: v }))} />
                Pin post
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={form.is_featured} onCheckedChange={(v) => setForm(prev => ({ ...prev, is_featured: v }))} />
                Feature post
              </label>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button onClick={() => handleSubmit('draft')} variant="outline" disabled={!form.title || createMutation.isPending}>
              Save Draft
            </Button>
            <Button onClick={() => handleSubmit('published')} disabled={!form.title || !form.content || createMutation.isPending} className="flex-1 sm:flex-initial">
              <Send className="w-4 h-4 mr-2" /> Publish Post
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}