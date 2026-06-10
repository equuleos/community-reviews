import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Camera, Save, User, Globe } from 'lucide-react';
import { toast } from 'sonner';
import SEO from '@/components/shared/SEO';

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '', full_name: '', bio: '', avatar_url: '', cover_image_url: '',
    social_links: { twitter: '', github: '', website: '', linkedin: '' },
  });

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || '',
        full_name: user.full_name || '',
        bio: user.bio || '',
        avatar_url: user.avatar_url || '',
        cover_image_url: user.cover_image_url || '',
        social_links: user.social_links || { twitter: '', github: '', website: '', linkedin: '' },
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (data) => db.auth.updateMe(data),
    onSuccess: () => toast.success('Profile updated successfully'),
  });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      setForm(prev => ({ ...prev, avatar_url: file_url }));
      toast.success('Avatar uploaded');
    } catch (err) {
      toast.error('Upload failed', { description: err.message });
    } finally {
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      setForm(prev => ({ ...prev, cover_image_url: file_url }));
      toast.success('Cover image uploaded');
    } catch (err) {
      toast.error('Upload failed', { description: err.message });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <SEO title="Settings" noindex />
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <h1 className="font-heading font-bold text-2xl mb-6">Settings</h1>

      <Tabs defaultValue="profile">
        <TabsList className="bg-secondary mb-6">
          <TabsTrigger value="profile"><User className="w-4 h-4 mr-2" /> Profile</TabsTrigger>
          <TabsTrigger value="social"><Globe className="w-4 h-4 mr-2" /> Social</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={form.avatar_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {(form.display_name || '?')[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                    <Camera className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>
                <div>
                  <p className="font-medium">{form.display_name || 'Your Name'}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
              </div>

              {/* Cover */}
              <div className="space-y-2">
                <Label>Cover Image</Label>
                <div className="relative h-32 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 overflow-hidden">
                  {form.cover_image_url && <img src={form.cover_image_url} alt="" className="w-full h-full object-cover" />}
                  <label className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6 text-white" />
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input value={form.username} onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))} placeholder="username" />
                </div>
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input value={form.full_name} onChange={(e) => setForm(prev => ({ ...prev, full_name: e.target.value }))} placeholder="Display Name" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea value={form.bio} onChange={(e) => setForm(prev => ({ ...prev, bio: e.target.value }))} placeholder="Tell us about yourself..." className="min-h-[100px]" />
              </div>

              <Button onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}>
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Social Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {['twitter', 'github', 'linkedin', 'website'].map(key => (
                <div key={key} className="space-y-2">
                  <Label className="capitalize">{key}</Label>
                  <Input
                    value={form.social_links[key] || ''}
                    onChange={(e) => setForm(prev => ({
                      ...prev,
                      social_links: { ...prev.social_links, [key]: e.target.value }
                    }))}
                    placeholder={`https://${key}.com/...`}
                  />
                </div>
              ))}
              <Button onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending}>
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}