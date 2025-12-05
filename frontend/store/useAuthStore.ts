// store/useAuthStore.ts
import { create } from 'zustand';
import { User } from '../types';

type AuthState = {
    user: User | null;
    accessToken: string | null;
    loading: boolean;
    setUser: (u: User | null) => void;
    setAccessToken: (t: string | null) => void;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => void;
    getMe: () => Promise<void>;
};

let _accessToken: string | null = null;

export const getAccessToken = () => _accessToken;
export const setAccessToken = (t: string | null) => {
    _accessToken = t;
    if (typeof window !== 'undefined') {
        if (t) localStorage.setItem('accessToken', t);
        else localStorage.removeItem('accessToken');
    }
};
export const clearTokens = () => {
    _accessToken = null;
    if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
    }
};

// Initialize token and user from localStorage
let _user: User | null = null;
if (typeof window !== 'undefined') {
    _accessToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        try {
            _user = JSON.parse(storedUser);
        } catch (e) {
            console.error('Failed to parse user from localStorage', e);
        }
    }
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: _user,
    accessToken: _accessToken,
    loading: false,
    setUser: (u) => {
        if (typeof window !== 'undefined') {
            if (u) localStorage.setItem('user', JSON.stringify(u));
            else localStorage.removeItem('user');
        }
        set({ user: u });
    },
    setAccessToken: (t) => { setAccessToken(t); set({ accessToken: t }); },
    login: async (email, password) => {
        try {
            set({ loading: true });
            // Use the axios instance which has baseURL configured
            const { default: api } = await import('../lib/api');

            console.log('Logging in with:', email);

            const res = await api.post('/auth/login', { email, password });
            const data = res.data;

            console.log('Login success:', data);

            // Adapted for backend response: { success: true, data: { token, user } }
            const token = data.data?.token || data.accessToken;
            const user = data.data?.user || data.user;

            setAccessToken(token);
            if (typeof window !== 'undefined') {
                localStorage.setItem('user', JSON.stringify(user));
            }
            set({ user: user, accessToken: token });
            return { success: true };
        } catch (err: any) {
            console.error('Login error details:', err);
            const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Network error';
            return { success: false, message: msg };
        } finally { set({ loading: false }); }
    },
    logout: () => {
        clearTokens();
        if (typeof window !== 'undefined') {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        set({ user: null, accessToken: null });
    },
    getMe: async () => {
        const { accessToken } = get();
        if (accessToken) {
            try {
                // Use the axios instance which has baseURL configured
                const { default: api } = await import('../lib/api');
                const res = await api.get('/auth/me');
                if (res.data.success) {
                    const user = res.data.data;
                    set({ user });
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('user', JSON.stringify(user));
                    }
                }
            } catch (error) {
                console.error('Failed to fetch user profile:', error);
                // If token is invalid, maybe logout? For now just log error.
            }
        }
    }
}));

export default useAuthStore;
