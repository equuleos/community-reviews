import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Bell, MessageSquare, ArrowBigUp, UserPlus, Award, AlertTriangle,
  AtSign, CheckCheck, Info
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import SEO from '@/components/shared/SEO';
import { cn } from '@/lib/utils';

const typeIcons = {
  mention: AtSign,
  reply: MessageSquare,
  upvote: ArrowBigUp,
  follow: UserPlus,
  message: MessageSquare,
  badge: Award,
  warning: AlertTriangle,
  system: Info,
};

const typeColors = {
  mention: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  reply: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  upvote: 'bg-primary/10 text-primary',
  follow: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  message: 'bg-accent/10 text-accent',
  badge: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  warning: 'bg-destructive/10 text-destructive',
  system: 'bg-secondary text-secondary-foreground',
};

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['all-notifications', user?.id],
    queryFn: () => db.entities.Notification.filter({ user_id: user?.id }, '-created_date', 50),
    enabled: !!user?.id,
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => db.entities.Notification.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['all-notifications'] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      for (const n of unread) {
        await db.entities.Notification.update(n.id, { is_read: true });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['all-notifications'] }),
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <SEO title="Notifications" noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading font-bold text-2xl flex items-center gap-2">
            <Bell className="w-6 h-6" /> Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground mt-1">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => markAllReadMutation.mutate()} disabled={markAllReadMutation.isPending}>
            <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="bg-card rounded-xl border border-border p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-muted rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
          <Bell className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notification => {
            const Icon = typeIcons[notification.type] || Info;
            const colorClass = typeColors[notification.type] || typeColors.system;
            const timeAgo = notification.created_date ? formatDistanceToNow(new Date(notification.created_date), { addSuffix: true }) : '';

            return (
              <button
                key={notification.id}
                onClick={() => {
                  if (!notification.is_read) markReadMutation.mutate(notification.id);
                  if (notification.link) navigate(notification.link);
                }}
                className={cn(
                  "w-full flex items-start gap-3 p-4 rounded-xl border transition-all text-left",
                  notification.is_read
                    ? "bg-card border-border hover:bg-secondary"
                    : "bg-primary/[0.02] border-primary/10 hover:bg-primary/[0.05]"
                )}
              >
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", colorClass)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm", !notification.is_read && "font-medium")}>{notification.title}</p>
                  {notification.message && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">{timeAgo}</p>
                </div>
                {!notification.is_read && (
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}