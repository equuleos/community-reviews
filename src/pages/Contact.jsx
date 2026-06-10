import StaticPage from './StaticPage';
import { Mail, MessageSquare, ShieldAlert } from 'lucide-react';

export default function Contact() {
  return (
    <StaticPage title="Contact">
      <p>We'd love to hear from you. Reach out for support, feedback, or moderation concerns.</p>
      <div className="not-prose grid gap-4 mt-6">
        <div className="flex items-start gap-3 bg-card border border-border rounded-xl p-4">
          <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">General & support</p>
            <p className="text-sm text-muted-foreground">support@example.com</p>
          </div>
        </div>
        <div className="flex items-start gap-3 bg-card border border-border rounded-xl p-4">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Report content or safety issues</p>
            <p className="text-sm text-muted-foreground">Use the report button on any post, or email safety@example.com</p>
          </div>
        </div>
        <div className="flex items-start gap-3 bg-card border border-border rounded-xl p-4">
          <MessageSquare className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Community questions</p>
            <p className="text-sm text-muted-foreground">Ask in the forum — our members and moderators are happy to help.</p>
          </div>
        </div>
      </div>
      <p className="text-xs mt-6">Replace these placeholder addresses with your real contact details before launch.</p>
    </StaticPage>
  );
}
