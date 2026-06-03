'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import BottomNav from './BottomNav';
import { getSocket } from '@/lib/socket';
import { useChatStore } from '@/store/chatStore';

const PUBLIC_ROUTES = ['/auth/login', '/auth/register', '/onboarding'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, fetchMe, setCouple } = useAuthStore();
  const { addMessage } = useChatStore();

  const isPublic = PUBLIC_ROUTES.some((r) => pathname.startsWith(r));

  useEffect(() => {
    if (!token && !isPublic) {
      router.replace('/auth/login');
      return;
    }
    if (token && !user) {
      fetchMe();
    }
  }, [token, user, isPublic]);

  // Socket connection
  useEffect(() => {
    if (!token || !user) return;

    const socket = getSocket();

    socket.on('new_message', ({ message }) => {
      const roomId = message.matchId || message.coupleId;
      if (roomId) addMessage(roomId, message);
    });

    socket.on('couple_created', ({ couple }) => {
      setCouple(couple);
      router.push('/couples');
    });

    return () => {
      socket.off('new_message');
      socket.off('couple_created');
    };
  }, [token, user]);

  const showNav = !isPublic && !pathname.startsWith('/onboarding');

  return (
    <>
      {children}
      {showNav && <BottomNav />}
    </>
  );
}
