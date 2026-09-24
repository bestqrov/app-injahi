'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import GroupTuitionTab from '@/components/mensualite/GroupTuitionTab';
import NewPaymentModal from '@/components/mensualite/NewPaymentModal';

export default function MensualitePage() {
    const [showNewPayment, setShowNewPayment] = useState(false);

    return (
        <div className="p-6 space-y-6">
            <NewPaymentModal open={showNewPayment} onClose={() => setShowNewPayment(false)} />

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Mensualités Soutien Scolaire</h1>
                    <p className="text-gray-500 mt-1">Suivi des paiements mensuels par matière</p>
                </div>
                <button
                    onClick={() => setShowNewPayment(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                    <Plus size={18} /> Nouveau Paiement
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-500 mb-4">Vue d'ensemble par groupe</h2>
                <GroupTuitionTab />
            </div>
        </div>
    );
}
