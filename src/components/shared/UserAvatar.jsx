import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const levelColors = {
  newcomer: 'bg-secondary text-secondary-foreground',
  regular: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  contributor: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  expert: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  legend: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

export default function UserAvatar({ userId, name, avatar, level, size = 'md', showLevel = false, clickable = true }) {
  const sizes = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const content = (
    <div className="flex items-center gap-2">
      <Avatar className={cn(sizes[size], "border-2 border-background shadow-sm")}>
        <AvatarImage src={avatar} />
        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
          {(name || '?')[0].toUpperCase()}
        </AvatarFallback>
      </Avatar>
      {showLevel && level && (
        <div>
          <p className="text-sm font-medium leading-tight">{name}</p>
          <Badge variant="secondary" className={cn("text-[10px] px-1.5 py-0", levelColors[level])}>
            {level}
          </Badge>
        </div>
      )}
    </div>
  );

  if (clickable && userId) {
    return <Link to={`/profile/${userId}`} className="hover:opacity-80 transition-opacity">{content}</Link>;
  }

  return content;
}