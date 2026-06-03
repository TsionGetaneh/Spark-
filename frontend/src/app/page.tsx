'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { user, hasCouple, fetchMe, isLoading, token } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.replace('/auth/login');
      return;
    }
    fetchMe();
  }, [token]);

  useEffect(() => {
    if (!user) return;
    if (!user.profileComplete) {
      router.replace('/onboarding');
    } else if (hasCouple) {
      router.replace('/couples');
    } else {
      router.replace('/discover');
    }
  }, [user, hasCouple]);

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-heartbeat">✨</div>
        <h1 className="text-3xl font-bold gradient-text">Spark</h1>
        <p className="text-white/50 mt-2">Loading your world...</p>
      </div>
    </div>
  );
}
