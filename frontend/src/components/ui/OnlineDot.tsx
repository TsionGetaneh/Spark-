import { cn } from '@/lib/utils';

interface OnlineDotProps {
  isOnline: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function OnlineDot({ isOnline, size = 'md', className }: OnlineDotProps) {
  if (!isOnline) return null;

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={cn(
        'block rounded-full bg-green-500 border-2 border-dark-card online-dot',
        sizeClasses[size],
        className
      )}
      aria-label="Online"
    />
  );
}
