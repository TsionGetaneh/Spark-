'use client';

import { motion } from 'framer-motion';

interface PairMood {
  userAEmoji?: string;
  userBEmoji?: string;
  userALabel?: string;
  userBLabel?: string;
}

interface PairMoodStripProps {
  pairMood: PairMood | null;
  userA: { id: string; name: string };
  userB: { id: string; name: string };
  currentUserId: string;
  onUpdate?: () => void;
}

export default function PairMoodStrip({
  pairMood,
  userA,
  userB,
  currentUserId,
  onUpdate,
}: PairMoodStripProps) {
  const isUserA = userA.id === currentUserId;
  const myEmoji = isUserA ? pairMood?.userAEmoji : pairMood?.userBEmoji;
  const myLabel = isUserA ? pairMood?.userALabel : pairMood?.userBLabel;
  const partnerEmoji = isUserA ? pairMood?.userBEmoji : pairMood?.userAEmoji;
  const partnerLabel = isUserA ? pairMood?.userBLabel : pairMood?.userALabel;
  const partnerName = isUserA ? userB.name : userA.name;

  return (
    <div className="spark-card p-4">
      <p className="text-xs text-white/40 mb-3 text-center font-medium uppercase tracking-wide">
        Today's Mood
      </p>
      <div className="flex items-center justify-between gap-4">
        {/* My mood */}
        <div className="flex-1 text-center">
          <motion.div
            whileTap={{ scale: 0.9 }}
            onClick={onUpdate}
            className="text-3xl cursor-pointer hover:scale-110 transition-transform"
          >
            {myEmoji || '😶'}
          </motion.div>
          <p className="text-xs text-white/50 mt-1 truncate">
            {myLabel || 'Set yours'}
          </p>
          <p className="text-xs text-white/30">You</p>
        </div>

        {/* Divider */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-px h-6 bg-white/10" />
          <span className="text-lg">💞</span>
          <div className="w-px h-6 bg-white/10" />
        </div>

        {/* Partner's mood */}
        <div className="flex-1 text-center">
          <motion.div
            animate={partnerEmoji ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="text-3xl"
          >
            {partnerEmoji || '😶'}
          </motion.div>
          <p className="text-xs text-white/50 mt-1 truncate">
            {partnerLabel || 'Waiting...'}
          </p>
          <p className="text-xs text-white/30 truncate">{partnerName}</p>
        </div>
      </div>
    </div>
  );
}
