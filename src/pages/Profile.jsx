import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import {
  Calendar, MessageSquare, Star, Users, Award, Shield,
  Globe, UserPlus, UserMinus, Settings, Flag
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import PostCard from '@/components/shared/PostCard';
import ReviewCard from '@/components/shared/ReviewCard';
import SEO from '@/components/shared/SEO';

const levelConfig = {
  newcomer: { label: 'Newcomer', color: 'bg-secondary text-secondary-foreground' },
  regular: { label: 'Regular', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  contributor: { label: 'Contributor', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  expert: { label: 'Expert', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  legend: { label: 'Legend', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
};

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const isOwnProfile = currentUser?.id === userId;

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => db.entities.User.filter({ id: userId }, '', 1),
  });
  const profileUser = users[0];

  const { data: posts = [] } = useQuery({
    queryKey: ['user-posts', userId],
    queryFn: () => db.entities.Post.filter({ author_id: userId, status: 'published' }, '-created_date', 20),
    enabled: !!userId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['user-reviews', userId],
    queryFn: () => db.entities.Review.filter({ author_id: userId, status: 'published' }, '-created_date', 20),
    enabled: !!userId,
  });

  const { data: follows = [] } = useQuery({
    queryKey: ['following', currentUser?.id, userId],
    queryFn: () => db.entities.Follow.filter({ follower_id: currentUser?.id, following_id: userId }),
    enabled: !!currentUser?.id && !isOwnProfile,
  });

  const isFollowing = follows.length > 0;

  const followMutation = useMutation({
    mutationFn: async () => {
      if (isFollowing) {
        await db.entities.Follow.delete(follows[0].id);
      } else {
        await db.entities.Follow.create({ follower_id: currentUser.id, following_id: userId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['following'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const reportUserMutation = useMutation({
    mutationFn: async () => {
      await db.entities.Report.create({
        reporter_id: currentUser.id,
        reporter_name: currentUser.full_name || currentUser.username || 'Anonymous',
        target_id: userId,
        target_type: 'user',
        reason: 'other',
        details: `User reported from profile page.`,
        status: 'pending',
      });
    },
    onSuccess: () => toast.success('Report submitted', { description: 'Our moderators will review this profile.' }),
    onError: () => toast.error('Could not submit report', { description: 'Please try again later.' }),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-48 bg-muted rounded-xl mb-4" />
          <div className="flex gap-4 items-end -mt-12 ml-6">
            <div className="w-24 h-24 bg-muted rounded-full border-4 border-background" />
            <div className="space-y-2 mb-4">
              <div className="h-6 bg-muted rounded w-40" />
              <div className="h-4 bg-muted rounded w-24" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">User not found</h2>
      </div>
    );
  }

  const level = levelConfig[profileUser.member_level || 'newcomer'];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title={profileUser?.full_name || profileUser?.username}
        description={profileUser?.bio || `View ${profileUser?.full_name || 'this member'}'s reviews, posts, and activity on Community Reviews.`}
        image={profileUser?.avatar_url}
        url={`/profile/${userId}`}
        noindex
      />
      {/* Cover & Avatar */}
      <div className="relative rounded-2xl overflow-hidden mb-6">
        <div className="h-48 sm:h-56 bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5">
          {profileUser.cover_image_url && (
            <img src={profileUser.cover_image_url} alt="" className="w-full h-full object-cover" />
          )}
        </div>

        <div className="absolute -bottom-12 left-6">
          <Avatar className="w-24 h-24 border-4 border-background shadow-xl">
            <AvatarImage src={profileUser.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {(profileUser.full_name || profileUser.username || '?')[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Info */}
      <div className="mt-14 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading font-bold text-2xl">{profileUser.display_name || profileUser.full_name || profileUser.username}</h1>
              <Badge className={level.color}>{level.label}</Badge>
              {profileUser.role === 'admin' && <Badge className="bg-destructive/10 text-destructive"><Shield className="w-3 h-3 mr-1" /> Admin</Badge>}
              {profileUser.role === 'moderator' && <Badge className="bg-primary/10 text-primary"><Shield className="w-3 h-3 mr-1" /> Mod</Badge>}
            </div>
            {profileUser.username && <p className="text-sm text-muted-foreground mt-0.5">@{profileUser.username}</p>}
            {profileUser.bio && <p className="text-sm mt-2 max-w-xl">{profileUser.bio}</p>}

            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Joined {profileUser.created_date ? format(new Date(profileUser.created_date), 'MMM yyyy') : 'recently'}</span>
              <span className="flex items-center gap-1"><Award className="w-4 h-4" /> {profileUser.reputation || 0} reputation</span>
              <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {profileUser.followers_count || 0} followers</span>
            </div>

            {/* Social Links */}
            {profileUser.social_links && Object.entries(profileUser.social_links).filter(([, v]) => v).length > 0 && (
              <div className="flex gap-2 mt-3">
                {Object.entries(profileUser.social_links).filter(([, v]) => v).map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors">
                    <Globe className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 shrink-0">
            {isOwnProfile ? (
              <Button variant="outline" asChild>
                <Link to="/settings"><Settings className="w-4 h-4 mr-2" /> Edit Profile</Link>
              </Button>
            ) : currentUser && (
              <>
                <Button
                  variant={isFollowing ? "outline" : "default"}
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                >
                  {isFollowing ? <><UserMinus className="w-4 h-4 mr-2" /> Unfollow</> : <><UserPlus className="w-4 h-4 mr-2" /> Follow</>}
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/messages?to=${userId}`}><MessageSquare className="w-4 h-4 mr-2" /> Message</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  title="Report this user"
                  onClick={() => reportUserMutation.mutate()}
                  disabled={reportUserMutation.isPending}
                >
                  <Flag className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Posts', value: posts.length, icon: MessageSquare },
          { label: 'Reviews', value: reviews.length, icon: Star },
          { label: 'Reputation', value: profileUser.reputation || 0, icon: Award },
          { label: 'Followers', value: profileUser.followers_count || 0, icon: Users },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-4 text-center">
              <Icon className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="font-heading font-bold text-xl">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="posts">
        <TabsList className="bg-secondary mb-6">
          <TabsTrigger value="posts">Posts ({posts.length})</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-3 mt-0">
          {posts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No posts yet</div>
          ) : posts.map(post => <PostCard key={post.id} post={post} />)}
        </TabsContent>

        <TabsContent value="reviews" className="mt-0">
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No reviews yet</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map(review => <ReviewCard key={review.id} review={review} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="badges" className="mt-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(profileUser.badges || []).length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">No badges yet</div>
            ) : (
              profileUser.badges.map((badge, i) => (
                <Card key={i}>
                  <CardContent className="p-4 text-center">
                    <Award className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                    <p className="font-medium text-sm">{badge}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}