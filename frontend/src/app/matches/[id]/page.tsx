'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Send, Gamepad2, ChevronRight, Heart } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import ChatBubble from '@/components/ui/ChatBubble';
import OnlineDot from '@/components/ui/OnlineDot';
import { getSocket } from '@/lib/socket';
import api from '@/lib/api';
import { getAvatarUrl } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface Match {
  id: string;
  partner: { id: string; name: string; photos: string[]; isOnline: boolean; bio?: string };
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { messages, fetchMessages, addMessage, setTyping, removeTyping, typingUsers } = useChatStore();
  const [match, setMatch] = useState<Match | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showPropose, setShowPropose] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  const roomMessages = messages[id] || [];
  const isTyping = typingUsers[id]?.length > 0;

  useEffect(() => {
    // Fetch match info
    api.get(`/api/matches/${id}`).then(({ data }) => setMatch(data)).catch(console.error);
    fetchMessages({ matchId: id });

    const socket = getSocket();
    socket.emit('join_room', { roomId: id });

    socket.on('new_message', ({ message }) => {
      if (message.matchId === id) addMessage(id, message);
    });
    socket.on('user_typing', ({ userId }) => {
      if (userId !== user?.id) setTyping(id, userId);
    });
    socket.on('user_stop_typing', ({ userId }) => {
      removeTyping(id, userId);
    });

    return () => {
      socket.off('new_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages]);

  const handleTyping = () => {
    const socket = getSocket();
    socket.emit('typing', { roomId: id });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('stop_typing', { roomId: id });
    }, 2000);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    const content = input.trim();
    setInput('');
    try {
      await api.post('/api/messages', { matchId: id, content, type: 'text' });
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const proposeCouple = async () => {
    if (!match) return;
    try {
      await api.post('/api/couples/propose', { matchId: id, partnerId: match.partner.id });
      router.push('/couples');
    } catch (err: any) {
      if (err.response?.data?.couple) router.push('/couples');
    }
  };

  return (
    <div className="fixed inset-0 bg-dark flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pt-12 border-b border-white/5 flex-shrink-0">
        <button onClick={() => router.back()} className="text-white/60 hover:text-white">
          <ArrowLeft size={22} />
        </button>

        {match && (
          <>
            <div className="relative">
              <img
                src={getAvatarUrl(match.partner.photos, match.partner.name)}
                alt={match.partner.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="absolute bottom-0 right-0">
                <OnlineDot isOnline={match.partner.isOnline} size="sm" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold">{match.partner.name}</p>
              <p className="text-xs text-white/40">
                {match.partner.isOnline ? 'Online now' : 'Offline'}
              </p>
            </div>
            <button
              onClick={() => setShowPropose(!showPropose)}
              className="flex items-center gap-1 bg-primary/10 border border-primary/20 text-primary text-xs px-3 py-1.5 rounded-full font-medium"
            >
              <Heart size={12} /> Couple up
            </button>
          </>
        )}
      </div>

      {/* Propose panel */}
      <AnimatePresence>
        {showPropose && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden border-b border-white/5"
          >
            <div className="p-4 bg-primary/5">
              <p className="text-sm font-medium mb-1">Ready to become an official couple? 💑</p>
              <p className="text-xs text-white/50 mb-3">This will create your shared Couples Space</p>
              <div className="flex gap-2">
                <button onClick={proposeCouple} className="btn-spark text-sm py-2 px-4 flex items-center gap-1">
                  <Heart size={14} /> Yes, couple up!
                </button>
                <button onClick={() => setShowPropose(false)} className="btn-outline text-sm py-2 px-4">
                  Not yet
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {roomMessages.length === 0 && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">👋</div>
            <p className="text-white/50 text-sm">Say hello to {match?.partner.name}!</p>
          </div>
        )}
        {roomMessages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} isOwn={msg.senderId === user?.id} />
        ))}
        {isTyping && (
          <div className="flex gap-2 items-center">
            <div className="flex gap-1 bg-dark-elevated rounded-full px-3 py-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 border-t border-white/5 flex gap-3 flex-shrink-0">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping();
          }}
          placeholder="Say something sweet..."
          className="spark-input flex-1"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="w-11 h-11 rounded-2xl bg-spark-gradient flex items-center justify-center flex-shrink-0 disabled:opacity-40"
        >
          <Send size={18} className="text-white" />
        </button>
      </form>
    </div>
  );
}
