'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, RefreshCw } from 'lucide-react';
import SwipeCard from '@/components/ui/SwipeCard';
import MatchModal from '@/components/ui/MatchModal';
import BottomNav from '@/components/layout/BottomNav';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface Profile {
  id: string;
  name: string;
  age: number;
  bio?: string;
  location?: string;
  interests: string[];
  photos: string[];
  compatibility?: { score: number; reason: string };
}

export default function DiscoverPage() {
  const { user } = useAuthStore();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMatch, setNewMatch] = useState<any>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({ minAge: 18, maxAge: 45 });
  const [currentIndex, setCurrentIndex] = useState(0);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/discover/profiles', {
        params: { minAge: filters.minAge, maxAge: filters.maxAge, limit: 20 },
      });
      setProfiles(data);
      setCurrentIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleSwipe = async (direction: 'like' | 'pass' | 'super') => {
    const profile = profiles[currentIndex];
    if (!profile) return;

    try {
      const { data } = await api.post('/api/discover/swipe', {
        targetId: profile.id,
        direction,
      });
      if (data.match) {
        setNewMatch({ ...data.match, partner: profile });
      }
    } catch (err) {
      console.error(err);
    }

    setCurrentIndex((prev) => prev + 1);
  };

  const currentProfiles = profiles.slice(currentIndex, currentIndex + 3);

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pt-12">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Discover ✨</h1>
          <p className="text-white/40 text-sm">Find your spark</p>
        </div>
        <button
          onClick={() => setShowFilter(!showFilter)}
          className="w-10 h-10 rounded-2xl bg-dark-card border border-white/10 flex items-center justify-center"
        >
          <Filter size={18} className="text-white/70" />
        </button>
      </div>

      {/* Filter drawer */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mx-5 mb-4 spark-card p-4 overflow-hidden"
          >
            <p className="text-sm font-semibold mb-3">Age Range</p>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-xs text-white/40">Min age</label>
                <input
                  type="number"
                  min={18}
                  max={filters.maxAge}
                  value={filters.minAge}
                  onChange={(e) => setFilters({ ...filters, minAge: parseInt(e.target.value) })}
                  className="spark-input text-sm mt-1"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-white/40">Max age</label>
                <input
                  type="number"
                  min={filters.minAge}
                  max={99}
                  value={filters.maxAge}
                  onChange={(e) => setFilters({ ...filters, maxAge: parseInt(e.target.value) })}
                  className="spark-input text-sm mt-1"
                />
              </div>
            </div>
            <button onClick={fetchProfiles} className="btn-spark w-full mt-3 text-sm py-2.5">
              Apply Filters
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card stack */}
      <div className="relative mx-5" style={{ height: '65vh' }}>
        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
              <p className="text-white/50 text-sm">Finding great matches...</p>
            </div>
          </div>
        ) : currentProfiles.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="text-5xl">💤</div>
              <h3 className="text-xl font-bold">No more profiles</h3>
              <p className="text-white/50 text-sm">Check back later for new people</p>
              <button
                onClick={fetchProfiles}
                className="btn-outline flex items-center gap-2 mx-auto"
              >
                <RefreshCw size={16} /> Refresh
              </button>
            </div>
          </div>
        ) : (
          [...currentProfiles].reverse().map((profile, i) => (
            <SwipeCard
              key={profile.id}
              profile={profile}
              isTop={i === currentProfiles.length - 1}
              onLike={() => handleSwipe('like')}
              onPass={() => handleSwipe('pass')}
              onSuper={() => handleSwipe('super')}
            />
          ))
        )}
      </div>

      {/* Match modal */}
      <MatchModal
        match={newMatch}
        myPhoto={user?.photos[0] || ''}
        myName={user?.name || ''}
        onClose={() => setNewMatch(null)}
      />

      <BottomNav />
    </div>
  );
}
