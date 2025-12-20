'use client';

import { useEffect, useState } from 'react';
import SecretaryAnalytics from '@/components/dashboard/SecretaryAnalytics';

export default function SecretaryDashboard() {
    const [name, setName] = useState('Secrétaire');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                if (payload.name) {
                    setName(`${payload.name} ${payload.surname || ''}`.trim());
                }
            } catch (error) {
                console.error('Failed to parse token:', error);
            }
        }
    }, []);

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
                <p className="text-gray-600 mt-2">Bienvenue sur votre espace, {name}</p>
            </div>

            <SecretaryAnalytics />
        </div>
    );
}
