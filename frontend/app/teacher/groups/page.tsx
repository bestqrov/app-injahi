'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import { Users, Calendar, BookOpen, Clock, ArrowRight } from 'lucide-react';

interface Group {
    id: string;
    name: string;
    subject: string;
    niveau: string;
    schedule: string;
    studentIds: string[];
    _count?: {
        students: number;
    };
}

export default function TeacherGroupsPage() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading, getMe } = useAuth();
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
            return;
        }

        if (user?.teacher?.id) {
            fetchGroups(user.teacher.id);
        } else if (!isLoading && user?.role === 'TEACHER' && !user.teacher) {
            // Fetch latest user profile to get teacher details
            getMe().then(() => {
                // The effect will run again when user updates
            });
        }
    }, [user, isLoading, isAuthenticated, router, getMe]);

    const fetchGroups = async (teacherId: string) => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.get(`http://localhost:5000/teachers/${teacherId}/groups`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGroups(response.data.data);
        } catch (error) {
            console.error('Error fetching groups:', error);
        } finally {
            setLoading(false);
        }
    };

    if (isLoading || (loading && user?.teacher?.id)) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                        >
                            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold text-slate-800">Mes Groupes</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                            {groups.length} Groupes
                        </span>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {groups.length === 0 && !loading ? (
                    <div className="text-center py-20">
                        <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-10 h-10 text-blue-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Aucun groupe assigné</h3>
                        <p className="text-slate-500 max-w-md mx-auto">
                            Vous n'avez pas encore de groupes assignés. Contactez l'administration pour vous attribuer des classes.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {groups.map((group) => (
                            <div
                                key={group.id}
                                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer"
                                onClick={() => router.push(`/teacher/groups/${group.id}`)}
                            >
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-xl ${group.subject.includes('Math') ? 'bg-blue-50 text-blue-600' :
                                            group.subject.includes('Physique') ? 'bg-violet-50 text-violet-600' :
                                                'bg-emerald-50 text-emerald-600'
                                            }`}>
                                            <BookOpen className="w-6 h-6" />
                                        </div>
                                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">
                                            {group.niveau}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                                        {group.name}
                                    </h3>

                                    <div className="space-y-3 mt-4">
                                        <div className="flex items-center text-slate-500 text-sm">
                                            <Users className="w-4 h-4 mr-2" />
                                            <span>{group.studentIds.length} Étudiants</span>
                                        </div>
                                        <div className="flex items-center text-slate-500 text-sm">
                                            <Clock className="w-4 h-4 mr-2" />
                                            <span>{group.schedule || 'Non défini'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-600">Voir détails</span>
                                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
