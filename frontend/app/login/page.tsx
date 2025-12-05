'use client';
import React, { useState, useEffect } from 'react';
import Input from '../../components/Input';
import Button from '../../components/Button';
import useAuthStore from '../../store/useAuthStore';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const login = useAuthStore(state => state.login);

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
        else if (user?.role === 'TEACHER') router.push('/teacher');
        else router.push('/');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white p-6 rounded shadow">
                <h1 className="text-xl font-bold mb-4">Connexion</h1>
                {error && <div className="mb-3 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-3">
                    <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <Input label="Mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <div className="flex gap-2">
                        <Button className="flex-1 bg-blue-600 text-white">Login</Button>
                        <Button type="button" onClick={() => { setEmail(''); setPassword(''); }} className="flex-1 bg-gray-200">Annuler</Button>
                    </div>
                </form>
                <div className="mt-3 flex justify-between text-sm">
                    <a href="/forgot-password" className="text-blue-600">Mot de passe oublié ?</a>
                    <a href="/register-admin" className="text-blue-600">Créer un compte</a>
                </div>
            </div>
        </div>
    );
}
