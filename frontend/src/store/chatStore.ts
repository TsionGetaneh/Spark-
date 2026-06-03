import { create } from 'zustand';
import api from '@/lib/api';

interface Message {
    id: string;
    senderId: string;
    matchId?: string;
    coupleId?: string;
    content: string;
    type: string;
    read: boolean;
    createdAt: string;
    sender: { id: string; name: string; photos: string[] };
}

interface ChatState {
    messages: Record<string, Message[]>;
    typingUsers: Record<string, string[]>;
    addMessage: (roomId: string, message: Message) => void;
    setMessages: (roomId: string, messages: Message[]) => void;
    fetchMessages: (params: { matchId?: string; coupleId?: string }) => Promise<void>;
    setTyping: (roomId: string, userId: string) => void;
    removeTyping: (roomId: string, userId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
    messages: {},
    typingUsers: {},

    addMessage: (roomId, message) => {
        set((state) => ({
            messages: {
                ...state.messages,
                [roomId]: [...(state.messages[roomId] || []), message],
            },
        }));
    },

    setMessages: (roomId, messages) => {
        set((state) => ({
            messages: { ...state.messages, [roomId]: messages },
        }));
    },

    fetchMessages: async ({ matchId, coupleId }) => {
        const params = matchId ? { matchId } : { coupleId };
        const { data } = await api.get('/api/messages', { params });
        const roomId = matchId || coupleId!;
        set((state) => ({
            messages: { ...state.messages, [roomId]: data },
        }));
    },

    setTyping: (roomId, userId) => {
        set((state) => ({
            typingUsers: {
                ...state.typingUsers,
                [roomId]: Array.from(new Set([...(state.typingUsers[roomId] || []), userId])),
            },
        }));
    },

    removeTyping: (roomId, userId) => {
        set((state) => ({
            typingUsers: {
                ...state.typingUsers,
                [roomId]: (state.typingUsers[roomId] || []).filter((id) => id !== userId),
            },
        }));
    },
}));
