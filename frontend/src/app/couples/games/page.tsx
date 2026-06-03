'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import GameCard from '@/components/ui/GameCard';
import BottomNav from '@/components/layout/BottomNav';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

const GAME_TYPES = [
  { id: 'truth_dare', emoji: '🎭', title: 'Truth or Dare', desc: 'Reveal secrets or take on challenges', gradient: 'from-purple-600 to-purple-400' },
  { id: 'would_you_rather', emoji: '🤔', title: 'Would You Rather', desc: 'Make impossible choices together', gradient: 'from-primary to-purple-500' },
  { id: 'trivia', emoji: '🧠', title: 'Love Trivia', desc: 'Test your knowledge about love', gradient: 'from-blue-500 to-teal-400' },
  { id: 'dare_missions', emoji: '🎯', title: 'Dare Missions', desc: 'Complete fun challenges', gradient: 'from-coral to-orange-400' },
  { id: 'how_well', emoji: '💌', title: 'How Well Do You Know Me?', desc: 'See how well you know each other', gradient: 'from-pink-500 to-primary' },
];

export default function GamesPage() {
  const router = useRouter();
  const { couple } = useAuthStore();
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [currentCard, setCurrentCard] = useState<any>(null);
  const [loadingCard, setLoadingCard] = useState(false);

  const startGame = async (type: string) => {
    if (!couple?.id) return;
    setActiveGame(type);
    setLoadingCard(true);
    try {
      await api.post('/api/games/start', { type, coupleId: couple.id });
      await drawCard(type);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCard(false);
    }
  };

  const drawCard = async (type: string) => {
    setLoadingCard(true);
    try {
      const cardType =
        type === 'truth_dare' ? (Math.random() > 0.5 ? 'truth' : 'dare')
        : type === 'dare_missions' ? 'dare'
        : type === 'how_well' ? 'how_well'
        : type;
      const { data } = await api.get(`/api/games/card/${cardType}`);
      setCurrentCard(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCard(false);
    }
  };

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 pt-12">
        {activeGame ? (
          <button onClick={() => { setActiveGame(null); setCurrentCard(null); }} className="text-white/60 hover:text-white">
            <ArrowLeft size={22} />
          </button>
        ) : null}
        <div>
          <h1 className="text-2xl font-bold gradient-text">Games 🎮</h1>
          {!activeGame && <p className="text-white/40 text-sm">Play together, grow together</p>}
        </div>
      </div>

      <div className="px-5">
        {!activeGame ? (
          /* Game selector */
          <div className="space-y-3">
            {GAME_TYPES.map((game, i) => (
              <motion.button
                key={game.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => startGame(game.id)}
                className="w-full spark-card p-4 flex items-center gap-4 text-left hover:border-white/10 transition-all"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${game.gradient} flex items-center justify-center text-2xl flex-shrink-0`}>
                  {game.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{game.title}</p>
                  <p className="text-xs text-white/40 mt-0.5">{game.desc}</p>
                </div>
                <span className="text-white/20">→</span>
              </motion.button>
            ))}
          </div>
        ) : (
          /* Active game */
          <div>
            {loadingCard ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : currentCard ? (
              <GameCard
                card={currentCard}
                onNext={() => drawCard(activeGame)}
              />
            ) : null}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
