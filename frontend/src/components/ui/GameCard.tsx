'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface GameCardProps {
  card: {
    type: string;
    content?: string;
    a?: string;
    b?: string;
    question?: string;
    options?: string[];
    answer?: string;
  };
  onNext?: () => void;
}

export default function GameCard({ card, onNext }: GameCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const typeEmoji: Record<string, string> = {
    truth: '💭',
    dare: '🎯',
    would_you_rather: '🤔',
    trivia: '🧠',
    how_well: '💌',
  };

  const typeLabel: Record<string, string> = {
    truth: 'Truth',
    dare: 'Dare',
    would_you_rather: 'Would You Rather',
    trivia: 'Love Trivia',
    how_well: 'How Well Do You Know Me?',
  };

  const typeGradient: Record<string, string> = {
    truth: 'from-purple-600 to-purple-400',
    dare: 'from-coral to-orange-400',
    would_you_rather: 'from-primary to-purple-500',
    trivia: 'from-blue-500 to-teal-400',
    how_well: 'from-pink-500 to-primary',
  };

  return (
    <div className="relative w-full aspect-[3/4] max-w-sm mx-auto" style={{ perspective: '1000px' }}>
      <motion.div
        className="w-full h-full relative"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 200, damping: 20 }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-3xl cursor-pointer"
          style={{ backfaceVisibility: 'hidden' }}
          onClick={() => setFlipped(true)}
        >
          <div className={`w-full h-full rounded-3xl bg-gradient-to-br ${typeGradient[card.type] || 'from-primary to-coral'} flex flex-col items-center justify-center p-8 shadow-spark-lg`}>
            <div className="text-6xl mb-4">{typeEmoji[card.type] || '✨'}</div>
            <h3 className="text-xl font-bold text-white text-center">{typeLabel[card.type]}</h3>
            <p className="text-white/70 text-sm mt-2 text-center">Tap to reveal</p>

            <div className="absolute bottom-6 flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-white/30"
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-3xl"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className={`w-full h-full rounded-3xl bg-dark-card border border-white/10 flex flex-col p-6 shadow-spark-lg`}>
            {/* Badge */}
            <div className="flex items-center gap-2 mb-4">
              <span className={`text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r ${typeGradient[card.type]} text-white`}>
                {typeEmoji[card.type]} {typeLabel[card.type]}
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              {/* Truth/Dare/How Well */}
              {(card.type === 'truth' || card.type === 'dare' || card.type === 'how_well') && (
                <p className="text-xl font-semibold text-white leading-relaxed text-center">
                  {card.content}
                </p>
              )}

              {/* Would You Rather */}
              {card.type === 'would_you_rather' && (
                <div className="space-y-3">
                  <button className="w-full py-4 px-4 rounded-2xl bg-primary/20 border border-primary/30 text-white font-medium text-left hover:bg-primary/30 transition-all">
                    <span className="text-primary font-bold text-sm block mb-1">Option A</span>
                    {card.a}
                  </button>
                  <div className="text-center text-white/50 font-bold">OR</div>
                  <button className="w-full py-4 px-4 rounded-2xl bg-coral/20 border border-coral/30 text-white font-medium text-left hover:bg-coral/30 transition-all">
                    <span className="text-coral font-bold text-sm block mb-1">Option B</span>
                    {card.b}
                  </button>
                </div>
              )}

              {/* Trivia */}
              {card.type === 'trivia' && (
                <div className="space-y-3">
                  <p className="text-lg font-semibold text-white text-center mb-4">{card.question}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {card.options?.map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSelectedOption(option);
                          setShowAnswer(true);
                        }}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                          showAnswer
                            ? option === card.answer
                              ? 'bg-green-500/30 border border-green-500 text-green-400'
                              : selectedOption === option
                              ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                              : 'bg-dark-elevated border border-white/10 text-white/50'
                            : 'bg-dark-elevated border border-white/10 text-white hover:border-primary/50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {showAnswer && (
                    <p className="text-center text-sm text-green-400 font-medium mt-2">
                      ✓ Answer: {card.answer}
                    </p>
                  )}
                </div>
              )}
            </div>

            {onNext && (
              <button
                onClick={() => {
                  setFlipped(false);
                  setSelectedOption(null);
                  setShowAnswer(false);
                  setTimeout(onNext, 300);
                }}
                className="btn-spark w-full mt-4"
              >
                Next Card →
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
