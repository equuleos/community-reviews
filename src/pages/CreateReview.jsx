import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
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
import { ArrowLeft, Image, X, Send } from 'lucide-react';
import StarRating from '@/components/shared/StarRating';
import RichTextArea from '@/components/shared/RichTextArea';

const CATEGORIES = ['Products', 'Services', 'Software', 'Hardware', 'Health', 'Finance', 'Education', 'Travel', 'Food', 'Entertainment', 'Other'];

export default function CreateReview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', content: '', rating: 0, category: '', tags: [], image_urls: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const createMutation = useMutation({
    mutationFn: (data) => db.entities.Review.create(data),
    onSuccess: (review) => navigate(`/review/${review.slug || review.id}`),
    onError: (err) => toast.error('Failed to create review', { description: err.message }),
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

  const handleSubmit = (status = 'published') => {
    if (status === 'published') {
      const check = checkContent(`${form.title}\n${form.content}`);
      if (!check.ok) {
        toast.error('Cannot submit', { description: check.reason });
        return;
      }
    }
    const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    createMutation.mutate({
      ...form, slug, status,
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
          <CardTitle className="font-heading text-2xl">Write a Review</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Rating */}
          <div className="space-y-2">
            <Label>Overall Rating</Label>
            <StarRating rating={form.rating} onRate={(r) => setForm(prev => ({ ...prev, rating: r }))} size="lg" />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label>Review Title</Label>
            <Input
              placeholder="Summarize your experience"
              value={form.title}
              onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(v) => setForm(prev => ({ ...prev, category: v }))}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label>Your Review</Label>
            <RichTextArea
              value={form.content}
              onChange={(v) => setForm(prev => ({ ...prev, content: v }))}
              placeholder="Share the details of your experience… Use **bold**, *italic*, and [links](https://…)"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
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
                    <button onClick={() => setForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))}><X className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Photos</Label>
            <div className="flex flex-wrap gap-3">
              {form.image_urls.map((url, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden bg-muted group">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setForm(prev => ({ ...prev, image_urls: prev.image_urls.filter((_, idx) => idx !== i) }))}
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

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button onClick={() => handleSubmit('draft')} variant="outline" disabled={!form.title || createMutation.isPending}>
              Save Draft
            </Button>
            <Button
              onClick={() => handleSubmit('published')}
              disabled={!form.title || !form.content || !form.rating || createMutation.isPending}
              className="flex-1 sm:flex-initial"
            >
              <Send className="w-4 h-4 mr-2" /> Publish Review
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}