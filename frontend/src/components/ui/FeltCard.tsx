import { formatRelativeTime } from '@/lib/utils';
import { getAvatarUrl } from '@/lib/utils';

interface FeltEntry {
  id: string;
  emoji: string;
  note?: string;
  type: string;
  createdAt: string;
  user: { id: string; name: string; photos: string[] };
}

const typeConfig = {
  daily: { label: 'Daily mood', color: 'from-purple-500/20 to-primary/20', border: 'border-primary/20' },
  love_note: { label: 'Love note', color: 'from-pink-500/20 to-red-500/20', border: 'border-pink-500/20' },
  gratitude: { label: 'Gratitude', color: 'from-yellow-500/20 to-orange-500/20', border: 'border-yellow-500/20' },
  conflict: { label: 'Resolved', color: 'from-blue-500/20 to-teal-500/20', border: 'border-blue-500/20' },
};

interface FeltCardProps {
  entry: FeltEntry;
  isOwn?: boolean;
}

export default function FeltCard({ entry, isOwn }: FeltCardProps) {
  const config = typeConfig[entry.type as keyof typeof typeConfig] || typeConfig.daily;

  return (
    <div className={`rounded-3xl p-4 bg-gradient-to-br ${config.color} border ${config.border} transition-all hover:scale-[1.01]`}>
      <div className="flex items-start gap-3">
        <div className="text-3xl">{entry.emoji}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <img
                src={getAvatarUrl(entry.user.photos, entry.user.name)}
                alt={entry.user.name}
                className="w-5 h-5 rounded-full object-cover"
              />
              <span className="text-xs text-white/60">
                {isOwn ? 'You' : entry.user.name}
              </span>
              <span className="text-xs text-white/30">·</span>
              <span className="text-xs text-white/30">{config.label}</span>
            </div>
            <span className="text-xs text-white/30 flex-shrink-0">
              {formatRelativeTime(entry.createdAt)}
            </span>
          </div>
          {entry.note && (
            <p className="text-sm text-white/80 leading-relaxed">{entry.note}</p>
          )}
        </div>
      </div>
    </div>
  );
}
