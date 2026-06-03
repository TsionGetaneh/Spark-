'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, Search } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import OnlineDot from '@/components/ui/OnlineDot';
import BottomNav from '@/components/layout/BottomNav';
import api from '@/lib/api';
import { formatRelativeTime, getAvatarUrl } from '@/lib/utils';
import { getSocket } from '@/lib/socket';

interface Match {
  id: string;
  partner: { id: string; name: string; photos: string[]; isOnline: boolean; lastSeen: string };
  lastMessage?: { content: string; createdAt: string; senderId: string };
  createdAt: string;
}

export default function MatchesPage() {
  const { user } = useAuthStore();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const { data } = await api.get('/api/matches');
        setMatches(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();

    // Listen for new matches
    const socket = getSocket();
    socket.on('new_match', ({ match }) => {
      fetchMatches();
    });

    return () => { socket.off('new_match'); };
  }, []);

  const filtered = matches.filter((m) =>
    m.partner.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="p-5 pt-12">
        <h1 className="text-2xl font-bold gradient-text mb-1">Matches 💕</h1>
        <p className="text-white/40 text-sm">{matches.length} connections</p>

        <div className="relative mt-4">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search matches..."
            className="spark-input pl-10"
          />
        </div>
      </div>

      {/* List */}
      <div className="px-5">
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="spark-card p-4 flex gap-3 animate-pulse">
                <div className="w-14 h-14 rounded-full bg-dark-elevated" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 bg-dark-elevated rounded-full w-24" />
                  <div className="h-3 bg-dark-elevated rounded-full w-40" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">💭</div>
            <h3 className="font-semibold text-lg">
              {search ? 'No results found' : 'No matches yet'}
            </h3>
            <p className="text-white/40 text-sm mt-1">
              {search ? 'Try a different name' : 'Start swiping to find your match'}
            </p>
            {!search && (
              <Link href="/discover" className="btn-spark inline-flex items-center gap-2 mt-4">
                Start Discovering
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((match) => (
              <Link key={match.id} href={`/matches/${match.id}`}>
                <div className="spark-card p-4 flex items-center gap-3 hover:border-white/10 transition-all active:scale-[0.98]">
                  <div className="relative flex-shrink-0">
                    <img
                      src={getAvatarUrl(match.partner.photos, match.partner.name)}
                      alt={match.partner.name}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                    <div className="absolute bottom-0.5 right-0.5">
                      <OnlineDot isOnline={match.partner.isOnline} size="sm" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-semibold">{match.partner.name}</span>
                      {match.lastMessage && (
                        <span className="text-xs text-white/30">
                          {formatRelativeTime(match.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/50 truncate">
                      {match.lastMessage
                        ? `${match.lastMessage.senderId === user?.id ? 'You: ' : ''}${match.lastMessage.content}`
                        : 'Say hello! 👋'}
                    </p>
                  </div>

                  <MessageCircle size={18} className="text-white/20 flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
