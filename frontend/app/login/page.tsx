'use client';
import React, { useState, useEffect } from 'react';
import Input from '../../components/Input';
import Button from '../../components/Button';
import useAuthStore from '../../store/useAuthStore';
import { useRouter } from 'next/navigation';
import { useSchoolProfile } from '@/hooks/useSchoolProfile';
import { GraduationCap } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const login = useAuthStore(state => state.login);
    const { profile, loading } = useSchoolProfile();

    useEffect(() => {
        // optional: check if already logged
        const token = (typeof window !== 'undefined') ? localStorage.getItem('accessToken') : null;
        if (token) {
            // Check role if possible, or just redirect to home which handles redirect
            // router.replace('/');
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const res = await login(email.trim(), password);
        if (!res.success) return setError(res.message || 'Login failed');
        // read role from store
        const user = useAuthStore.getState().user;
        if (user?.role === 'ADMIN') router.push('/admin');
        else if (user?.role === 'SECRETARY') router.push('/secretary');
        else router.push('/');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-white/50">

                {/* Logo & School Name */}
                <div className="flex flex-col items-center mb-8">
                    {profile.logo ? (
                        <div className="w-24 h-24 mb-4 rounded-2xl p-2 bg-white shadow-sm border border-gray-100 flex items-center justify-center">
                            <img
                                src={profile.logo}
                                alt={profile.schoolName}
                                className="w-full h-full object-contain"
                            />
                        </div>
                    ) : (
                        <div className="w-20 h-20 mb-4 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                            <GraduationCap size={40} />
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-gray-900 text-center">{profile.schoolName}</h1>
                    <p className="text-gray-500 text-sm mt-1">Portail de Gestion</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-gray-50 focus:bg-white"
                        placeholder="admin@ecole.com"
                    />
                    <div className="space-y-1">
                        <Input
                            label="Mot de passe"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-gray-50 focus:bg-white"
                            placeholder="••••••••"
                        />
                        <div className="flex justify-end">
                            <a href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                Mot de passe oublié ?
                            </a>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-600/20 rounded-xl font-medium text-base transition-all hover:scale-[1.02]">
                            Se connecter
                        </Button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p className="text-gray-500 text-sm">
                        Vous n'avez pas de compte ? <a href="/register-admin" className="text-blue-600 font-medium hover:underline">Créer un compte</a>
                    </p>
                </div>
            </div>
        </div>
    );
}
