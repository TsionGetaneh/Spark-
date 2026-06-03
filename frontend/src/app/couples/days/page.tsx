'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Lock } from 'lucide-react';
import DayCard from '@/components/ui/DayCard';
import BottomNav from '@/components/layout/BottomNav';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';

const MOOD_EMOJIS = ['😄', '😊', '😌', '😐', '😢', '😤', '🤩', '😴'];

interface DayEntry {
  id: string;
  mood: string;
  summary: string;
  highlight?: string;
  createdAt: string;
  user: { id: string; name: string; photos: string[] };
}

export default function DaysPage() {
  const { user, couple } = useAuthStore();
  const [grouped, setGrouped] = useState<Record<string, DayEntry[]>>({});
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ mood: '😊', summary: '', highlight: '' });
  const [submitting, setSubmitting] = useState(false);
  const [todaySubmitted, setTodaySubmitted] = useState(false);

  const fetchDays = async () => {
    if (!couple?.id) return;
    try {
      const { data } = await api.get(`/api/days/${couple.id}`);
      setGrouped(data.grouped || {});

      // Check if user submitted today
      const today = new Date().toDateString();
      const todayEntries = data.grouped?.[today] || [];
      setTodaySubmitted(todayEntries.some((e: DayEntry) => e.user.id === user?.id));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchDays(); }, [couple?.id]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post('/api/days', form);
      setShowForm(false);
      setForm({ mood: '😊', summary: '', highlight: '' });
      fetchDays();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const sortedDates = Object.keys(grouped).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pt-12">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Our Days 📅</h1>
          <p className="text-white/40 text-sm">A life in moments</p>
        </div>
        {!todaySubmitted && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary text-sm px-3 py-2 rounded-2xl font-medium"
          >
            <Plus size={14} /> Today
          </button>
        )}
      </div>

      {/* Today's prompt */}
      {!todaySubmitted && (
        <div className="mx-5 mb-4 spark-card p-4 border-primary/20">
          <p className="text-sm font-semibold mb-1">How was your day? ✨</p>
          <p className="text-xs text-white/50 mb-3">Share today before seeing your partner's entry</p>
          <button onClick={() => setShowForm(true)} className="btn-spark text-sm py-2">
            Share My Day
          </button>
        </div>
      )}

      {/* Days list */}
      <div className="px-5 space-y-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">📅</div>
            <p className="text-white/50">No days shared yet. Start documenting your story!</p>
          </div>
        ) : (
          sortedDates.map((date) => (
            <div key={date}>
              <p className="text-xs text-white/40 font-medium mb-2 uppercase tracking-wide">
                {date === new Date().toDateString() ? 'Today' : formatDate(date)}
              </p>
              {grouped[date].length === 1 && grouped[date][0].user.id !== user?.id ? (
                <div className="spark-card p-4 flex items-center gap-3">
                  <Lock size={16} className="text-white/30" />
                  <p className="text-sm text-white/50">Share your day to reveal your partner's entry</p>
                </div>
              ) : (
                <DayCard entries={grouped[date]} currentUserId={user?.id || ''} />
              )}
            </div>
          ))
        )}
      </div>

      {/* Add day modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            className="w-full max-w-md mx-auto bg-dark-card rounded-t-3xl p-6"
          >
            <h3 className="font-bold text-lg mb-4">How was your day? 💭</h3>

            <div className="mb-4">
              <p className="text-sm text-white/50 mb-2">Your mood</p>
              <div className="flex gap-3">
                {MOOD_EMOJIS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setForm({ ...form, mood: e })}
                    className={`text-2xl transition-all ${form.mood === e ? 'scale-125' : 'opacity-50 hover:opacity-100'}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3">
              <label className="text-sm text-white/50 mb-1.5 block">Summary</label>
              <textarea
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Describe your day in a few words..."
                className="spark-input min-h-[80px] resize-none"
                maxLength={500}
              />
            </div>

            <div className="mb-4">
              <label className="text-sm text-white/50 mb-1.5 block">Highlight (optional)</label>
              <input
                value={form.highlight}
                onChange={(e) => setForm({ ...form, highlight: e.target.value })}
                placeholder="Best moment of the day..."
                className="spark-input"
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
              <button
                onClick={handleSubmit}
                disabled={!form.summary.trim() || submitting}
                className="btn-spark flex-1 disabled:opacity-40"
              >
                {submitting ? 'Sharing...' : 'Share Day ✨'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
