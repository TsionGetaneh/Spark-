import { getAvatarUrl } from '@/lib/utils';

interface DayEntry {
  id: string;
  mood: string;
  summary: string;
  highlight?: string;
  createdAt: string;
  user: { id: string; name: string; photos: string[] };
}

interface DayCardProps {
  entries: DayEntry[];
  currentUserId: string;
}

export default function DayCard({ entries, currentUserId }: DayCardProps) {
  const myEntry = entries.find((e) => e.user.id === currentUserId);
  const partnerEntry = entries.find((e) => e.user.id !== currentUserId);

  const EntryBlock = ({ entry, label }: { entry: DayEntry; label: string }) => (
    <div className="flex-1 spark-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <img
          src={getAvatarUrl(entry.user.photos, entry.user.name)}
          alt={entry.user.name}
          className="w-6 h-6 rounded-full object-cover"
        />
        <span className="text-xs text-white/50">{label}</span>
        <span className="text-lg ml-auto">{entry.mood}</span>
      </div>
      <p className="text-sm text-white/80 leading-relaxed">{entry.summary}</p>
      {entry.highlight && (
        <div className="mt-3 bg-primary/10 rounded-2xl px-3 py-2">
          <p className="text-xs text-primary font-medium mb-0.5">Highlight ✨</p>
          <p className="text-xs text-white/70">{entry.highlight}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex gap-3">
      {myEntry && <EntryBlock entry={myEntry} label="You" />}
      {partnerEntry && <EntryBlock entry={partnerEntry} label={partnerEntry.user.name} />}
    </div>
  );
}
