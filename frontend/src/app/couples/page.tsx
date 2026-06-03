'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import DayCounter from '@/components/ui/DayCounter';
import PairMoodStrip from '@/components/ui/PairMoodStrip';
import OnlineDot from '@/components/ui/OnlineDot';
import BottomNav from '@/components/layout/BottomNav';
import api from '@/lib/api';
import { getAvatarUrl } from '@/lib/utils';
import { getSocket } from '@/lib/socket';

const MOOD_EMOJIS = ['😊', '😍', '🥰', '😌', '😄', '🤩', '🥺', '😢', '😴', '🤗', '😤', '😏'];

const pillars = [
  { href: '/couples/games', emoji: '🎭', label: 'Games', desc: 'Play together' },
  { href: '/couples/felt', emoji: '💭', label: 'Felt', desc: 'Share feelings' },
  { href: '/couples/photos', emoji: '📸', label: 'Photos', desc: 'Your memories' },
  { href: '/couples/days', emoji: '📅', label: 'Our Days', desc: 'Daily moments' },
];

export default function CouplesDashboard() {
  const { user, couple, setCouple } = useAuthStore();
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCouple = async () => {
      try {
        const { data } = await api.get('/api/couples/me');
        setCouple(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCouple();

    const socket = getSocket();
    if (couple?.id) {
      socket.emit('join_room', { roomId: couple.id });
      socket.on('pair_mood_updated', ({ pairMood }) => {
        setCouple({ ...couple, pairMoods: [pairMood] } as any);
      });
    }

    return () => { socket.off('pair_mood_updated'); };
  }, [couple?.id]);

  const setMood = async (emoji: string) => {
    setShowMoodPicker(false);
    try {
      await api.post('/api/couples/pair-mood', { emoji, label: emoji });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !couple || !user) {
    return (
      <div className="page-container bg-dark flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white/50 text-sm">Loading your space...</p>
        </div>
      </div>
    );
  }

  const partner = couple.userAId === user.id ? couple.userB : couple.userA;
  const pairMood = (couple as any).pairMoods?.[0] || null;

  return (
    <div className="page-container bg-dark overflow-y-auto">
      {/* Header */}
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-spark-gradient opacity-20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
          <div className="text-2xl mb-1">{couple.coupleEmoji || '💑'}</div>
          <h1 className="text-xl font-bold">
            {couple.coupleName || `${user.name} & ${partner?.name}`}
          </h1>

          {/* Partner photos */}
          <div className="flex items-center mt-3 -space-x-3">
            <div className="relative">
              <img
                src={getAvatarUrl(user.photos, user.name)}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-dark"
              />
              <div className="absolute bottom-0.5 right-0.5">
                <OnlineDot isOnline={true} size="sm" />
              </div>
            </div>
            <div className="relative z-10">
              <img
                src={getAvatarUrl(partner?.photos || [], partner?.name || '')}
                alt={partner?.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-dark"
              />
              <div className="absolute bottom-0.5 right-0.5">
                <OnlineDot isOnline={partner?.isOnline || false} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 space-y-4 -mt-2">
        {/* Day counter */}
        <div className="spark-card p-5">
          <DayCounter days={(couple as any).daysTogether || 0} emoji={couple.coupleEmoji || '💑'} />
        </div>

        {/* Pair mood */}
        {user && partner && (
          <PairMoodStrip
            pairMood={pairMood}
            userA={{ id: couple.userAId, name: couple.userA.name }}
            userB={{ id: couple.userBId, name: couple.userB.name }}
            currentUserId={user.id}
            onUpdate={() => setShowMoodPicker(true)}
          />
        )}

        {/* Mood picker */}
        {showMoodPicker && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="spark-card p-4"
          >
            <p className="text-sm font-medium mb-3">How are you feeling? 💭</p>
            <div className="grid grid-cols-6 gap-2">
              {MOOD_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setMood(emoji)}
                  className="text-2xl hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Pillars grid */}
        <div>
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wide mb-3">Your Space</h2>
          <div className="grid grid-cols-2 gap-3">
            {pillars.map((pillar) => (
              <Link key={pillar.href} href={pillar.href}>
                <motion.div
                  whileTap={{ scale: 0.97 }}
                  className="spark-card p-4 hover:border-white/10 transition-all cursor-pointer"
                >
                  <div className="text-3xl mb-2">{pillar.emoji}</div>
                  <p className="font-semibold">{pillar.label}</p>
                  <p className="text-xs text-white/40 mt-0.5">{pillar.desc}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* Couple settings */}
        <Link href="/settings">
          <div className="spark-card p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">Couple Settings</p>
              <p className="text-xs text-white/40 mt-0.5">Name, emoji, anniversary</p>
            </div>
            <span className="text-white/30">⚙️</span>
          </div>
        </Link>
      </div>

      <BottomNav />
    </div>
  );
}
