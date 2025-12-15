'use client';

import SecretaryAnalytics from '@/components/dashboard/SecretaryAnalytics';

export default function SecretaryDashboard() {
    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
                <p className="text-gray-600 mt-2">Bienvenue sur votre espace secrétaire</p>
            </div>

            <SecretaryAnalytics />
        </div>
    );
}
