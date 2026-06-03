'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { MessageCircle, X } from 'lucide-react';
import { getAvatarUrl } from '@/lib/utils';

interface MatchModalProps {
  match: {
    id: string;
    partner: { id: string; name: string; photos: string[] };
  } | null;
  myPhoto: string;
  myName: string;
  onClose: () => void;
}

export default function MatchModal({ match, myPhoto, myName, onClose }: MatchModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!match) return;

    // Dynamic import confetti to avoid SSR issues
    import('canvas-confetti').then((confetti) => {
      confetti.default({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.4 },
        colors: ['#FF6B9D', '#FF8E53', '#7C3AED', '#FFFFFF', '#FFD700'],
      });
    });
  }, [match]);

  if (!match) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="spark-card p-8 text-center max-w-sm w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-5xl mb-4 animate-bounce">🎉</div>
          <h2 className="text-3xl font-bold gradient-text mb-2">It's a Match!</h2>
          <p className="text-white/60 text-sm mb-6">
            You and <span className="text-white font-semibold">{match.partner.name}</span> liked each other
          </p>

          {/* Photos */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="relative">
              <img
                src={getAvatarUrl([myPhoto], myName)}
                alt={myName}
                className="w-20 h-20 rounded-full object-cover border-4 border-primary shadow-spark"
              />
            </div>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-2xl"
            >
              💕
            </motion.div>
            <div className="relative">
              <img
                src={getAvatarUrl(match.partner.photos, match.partner.name)}
                alt={match.partner.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-coral shadow-spark"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Link
              href={`/matches/${match.id}`}
              className="btn-spark w-full flex items-center justify-center gap-2"
              onClick={onClose}
            >
              <MessageCircle size={18} />
              Send a Message
            </Link>
            <button onClick={onClose} className="btn-outline w-full">
              Keep Swiping
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
