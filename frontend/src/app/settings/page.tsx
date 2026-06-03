'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogOut, ChevronRight, Bell, Shield, Heart, Palette } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import BottomNav from '@/components/layout/BottomNav';
import api from '@/lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const { logout, couple, setCouple, user } = useAuthStore();
  const [coupleForm, setCoupleForm] = useState({
    coupleName: couple?.coupleName || '',
    coupleEmoji: couple?.coupleEmoji || '💑',
  });
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  const saveCoupleSettings = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/api/couples/me', coupleForm);
      setCouple(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const EMOJIS = ['💑', '💕', '💖', '💞', '🌹', '✨', '🔥', '🌸', '🦋', '💫'];

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 pt-12">
        <button onClick={() => router.back()} className="text-white/60 hover:text-white">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      <div className="px-5 space-y-5">
        {/* Couple settings */}
        {couple && (
          <div>
            <p className="text-xs text-white/40 uppercase tracking-wide font-medium mb-3">Couple</p>
            <div className="spark-card p-4 space-y-4">
              <div>
                <label className="text-sm text-white/50 mb-1.5 block">Couple Name</label>
                <input
                  value={coupleForm.coupleName}
                  onChange={(e) => setCoupleForm({ ...coupleForm, coupleName: e.target.value })}
                  placeholder={`${user?.name} & Partner`}
                  className="spark-input"
                />
              </div>

              <div>
                <label className="text-sm text-white/50 mb-2 block">Couple Emoji</label>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      onClick={() => setCoupleForm({ ...coupleForm, coupleEmoji: e })}
                      className={`text-2xl p-2 rounded-xl transition-all ${
                        coupleForm.coupleEmoji === e ? 'bg-primary/20 scale-110' : 'hover:bg-white/5'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={saveCoupleSettings}
                disabled={saving}
                className="btn-spark w-full text-sm py-2.5"
              >
                {saving ? 'Saving...' : 'Save Couple Settings'}
              </button>
            </div>
          </div>
        )}

        {/* App settings */}
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wide font-medium mb-3">App</p>
          <div className="spark-card divide-y divide-white/5">
            {[
              { icon: Bell, label: 'Notifications', desc: 'Push & in-app alerts' },
              { icon: Shield, label: 'Privacy', desc: 'Who can see your profile' },
              { icon: Palette, label: 'Appearance', desc: 'Theme & display' },
            ].map(({ icon: Icon, label, desc }) => (
              <button key={label} className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-all">
                <Icon size={18} className="text-white/50" />
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-white/40">{desc}</p>
                </div>
                <ChevronRight size={16} className="text-white/30" />
              </button>
            ))}
          </div>
        </div>

        {/* Account */}
        <div>
          <p className="text-xs text-white/40 uppercase tracking-wide font-medium mb-3">Account</p>
          <div className="spark-card">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-4 text-red-400 hover:bg-red-500/5 transition-all rounded-3xl"
            >
              <LogOut size={18} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>

        <p className="text-center text-white/20 text-xs pb-4">Spark ✨ v1.0.0 · Made with love</p>
      </div>

      <BottomNav />
    </div>
  );
}
