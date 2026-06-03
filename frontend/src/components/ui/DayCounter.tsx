'use client';

import { motion } from 'framer-motion';

interface DayCounterProps {
  days: number;
  emoji?: string;
}

export default function DayCounter({ days, emoji = '💑' }: DayCounterProps) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="text-center"
    >
      <div className="text-3xl mb-1">{emoji}</div>
      <motion.div
        key={days}
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-4xl font-bold gradient-text"
      >
        {days.toLocaleString()}
      </motion.div>
      <p className="text-white/50 text-sm mt-1">
        {days === 1 ? 'day together' : 'days together'}
      </p>
    </motion.div>
  );
}
