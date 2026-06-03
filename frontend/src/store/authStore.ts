import { create } from 'zustand';
import api from '@/lib/api';

interface User {
    id: string;
    email: string;
    name: string;
    age: number;
    gender: string;
    bio?: string;
    location?: string;
    interests: string[];
    photos: string[];
    profileComplete: boolean;
    isOnline: boolean;
    lastSeen: string;
}

interface Couple {
    id: string;
    userAId: string;
    userBId: string;
    anniversary: string;
    coupleEmoji: string;
    coupleName?: string;
    userA: { id: string; name: string; photos: string[]; isOnline: boolean };
    userB: { id: string; name: string; photos: string[]; isOnline: boolean };
    daysTogether?: number;
    partner?: { id: string; name: string; photos: string[]; isOnline: boolean };
}

interface AuthState {
    user: User | null;
    couple: Couple | null;
    hasCouple: boolean;
    isLoading: boolean;
    token: string | null;
    setUser: (user: User) => void;
    setCouple: (couple: Couple | null) => void;
    setToken: (token: string) => void;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    fetchMe: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
}

interface RegisterData {
    email: string;
    password: string;
    name: string;
    age: number;
    gender: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    couple: null,
    hasCouple: false,
    isLoading: false,
    token: typeof window !== 'undefined' ? localStorage.getItem('spark_token') : null,

    setUser: (user) => set({ user }),
    setCouple: (couple) => set({ couple, hasCouple: !!couple }),
    setToken: (token) => {
        localStorage.setItem('spark_token', token);
        set({ token });
    },

    login: async (email, password) => {
        set({ isLoading: true });
        try {
            const { data } = await api.post('/api/auth/login', { email, password });
            localStorage.setItem('spark_token', data.token);
            set({ token: data.token, user: data.user, hasCouple: data.hasCouple, isLoading: false });
        } catch (err) {
            set({ isLoading: false });
            throw err;
        }
    },

    register: async (registerData) => {
        set({ isLoading: true });
        try {
            const { data } = await api.post('/api/auth/register', registerData);
            localStorage.setItem('spark_token', data.token);
            set({ token: data.token, user: data.user, isLoading: false });
        } catch (err) {
            set({ isLoading: false });
            throw err;
        }
    },

    logout: async () => {
        try {
            await api.post('/api/auth/logout');
        } catch (_) { }
        localStorage.removeItem('spark_token');
        set({ user: null, couple: null, hasCouple: false, token: null });
    },

    fetchMe: async () => {
        set({ isLoading: true });
        try {
            const { data } = await api.get('/api/auth/me');
            set({
                user: data.user,
                couple: data.couple,
                hasCouple: data.hasCouple,
                isLoading: false,
            });
        } catch (_) {
            set({ isLoading: false });
        }
    },

    updateProfile: async (profileData) => {
        const { data } = await api.patch('/api/users/profile', profileData);
        set({ user: data });
        return data;
    },
}));
