'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import FeltCard from '@/components/ui/FeltCard';
import BottomNav from '@/components/layout/BottomNav';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

const FELT_TYPES = [
  { id: 'daily', label: 'Daily Mood', emoji: '😊', desc: 'How are you feeling today?' },
  { id: 'love_note', label: 'Love Note', emoji: '💌', desc: 'Write something sweet' },
  { id: 'gratitude', label: 'Gratitude', emoji: '🙏', desc: 'What are you grateful for?' },
  { id: 'conflict', label: 'Resolved It', emoji: '🕊️', desc: 'Share that you worked it out' },
];

const MOOD_EMOJIS = ['😊', '😍', '🥰', '😌', '😄', '🤩', '🥺', '😢', '😴', '🤗', '😤', '😏', '💪', '🌟', '✨'];

interface FeltEntry {
  id: string;
  emoji: string;
  note?: string;
  type: string;
  createdAt: string;
  user: { id: string; name: string; photos: string[] };
}

export default function FeltPage() {
  const { user } = useAuthStore();
  const [entries, setEntries] = useState<FeltEntry[]>([]);
  const [activeType, setActiveType] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedType, setSelectedType] = useState('daily');
  const [selectedEmoji, setSelectedEmoji] = useState('😊');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEntries = async () => {
    try {
      const params = activeType !== 'all' ? { type: activeType, limit: 30 } : { limit: 30 };
      const { data } = await api.get('/api/felt', { params });
      setEntries(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchEntries(); }, [activeType]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post('/api/felt', { emoji: selectedEmoji, note, type: selectedType });
      setShowForm(false);
      setNote('');
      fetchEntries();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pt-12">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Felt 💭</h1>
          <p className="text-white/40 text-sm">Express & connect</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-10 h-10 rounded-2xl bg-spark-gradient flex items-center justify-center shadow-spark"
        >
          <Plus size={20} className="text-white" />
        </button>
      </div>

      {/* Type filter */}
      <div className="px-5 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveType('all')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeType === 'all' ? 'bg-primary text-white' : 'bg-dark-card text-white/50'
            }`}
          >
            All
          </button>
          {FELT_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveType(t.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeType === t.id ? 'bg-primary text-white' : 'bg-dark-card text-white/50'
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Entries */}
      <div className="px-5 space-y-3">
        {entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">💭</div>
            <p className="text-white/50">Nothing here yet. Share how you feel!</p>
          </div>
        ) : (
          entries.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <FeltCard entry={entry} isOwn={entry.user.id === user?.id} />
            </motion.div>
          ))
        )}
      </div>

      {/* Add felt modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            className="w-full max-w-md mx-auto bg-dark-card rounded-t-3xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Share how you feel</h3>
              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-white/50" />
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {FELT_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedType(t.id)}
                  className={`p-3 rounded-2xl text-left transition-all ${
                    selectedType === t.id
                      ? 'bg-primary/20 border border-primary/50'
                      : 'bg-dark-elevated border border-white/10'
                  }`}
                >
                  <div className="text-xl mb-1">{t.emoji}</div>
                  <p className="text-sm font-medium">{t.label}</p>
                  <p className="text-xs text-white/40">{t.desc}</p>
                </button>
              ))}
            </div>

            {/* Emoji picker */}
            <p className="text-sm text-white/50 mb-2">Pick your emoji</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {MOOD_EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setSelectedEmoji(e)}
                  className={`text-2xl transition-all ${selectedEmoji === e ? 'scale-125' : 'opacity-60 hover:opacity-100'}`}
                >
                  {e}
                </button>
              ))}
            </div>

            {/* Note */}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (optional)..."
              className="spark-input min-h-[80px] resize-none mb-4"
            />

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-spark w-full"
            >
              {submitting ? 'Sharing...' : `Share ${selectedEmoji}`}
            </button>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
