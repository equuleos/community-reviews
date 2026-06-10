import { ShieldAlert } from 'lucide-react';
import { SAFETY_DISCLAIMER } from '@/config/forum';

export default function SafetyDisclaimer({ compact = false, text }) {
  const message = text || SAFETY_DISCLAIMER;
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 ${compact ? 'p-3' : 'p-4'}`}>
      <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
      <p className={`${compact ? 'text-xs' : 'text-sm'} leading-relaxed`}>
        {message}
      </p>
    </div>
  );
}
