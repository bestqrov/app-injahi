'use client';

import { useState } from 'react';
import GroupTuitionTab from '@/components/mensualite/GroupTuitionTab';
import StudentTuitionTab from '@/components/mensualite/StudentTuitionTab';

export default function MensualitePage() {
    const [tab, setTab] = useState<'group' | 'student'>('group');

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Mensualités Soutien Scolaire</h1>
                <p className="text-gray-500 mt-1">Suivi des paiements mensuels par matière</p>
            </div>

            <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setTab('group')}
                    className={`px-4 py-2 font-medium border-b-2 -mb-px ${
                        tab === 'group' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                    }`}
                >
                    Par Groupe
                </button>
                <button
                    onClick={() => setTab('student')}
                    className={`px-4 py-2 font-medium border-b-2 -mb-px ${
                        tab === 'student' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'
                    }`}
                >
                    Par Élève
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                {tab === 'group' ? <GroupTuitionTab /> : <StudentTuitionTab />}
            </div>
        </div>
    );
}
