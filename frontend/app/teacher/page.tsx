'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { BookCopy, Users, Clock, Calendar, ChevronRight, PlusCircle, BookOpen, MapPin, UserCheck } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, onClick }) => (
    <div
        onClick={onClick}
        className={`bg-white p-6 rounded-2xl shadow-lg flex items-center gap-4 border-l-4 ${color.replace('text-', 'border-')} transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${onClick ? 'cursor-pointer' : ''}`}
    >
        <div className={`w-14 h-14 rounded-full bg-opacity-10 flex items-center justify-center ${color.replace('text-', 'bg-').replace('600', '100').replace('500', '100')}`}>
            <div className={color}>{icon}</div>
        </div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

interface QuickActionProps {
    title: string;
    icon: React.ReactNode;
    color: string;
    onClick: () => void;
}

const QuickAction: React.FC<QuickActionProps> = ({ title, icon, color, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center p-4 rounded-xl bg-white shadow-md border border-gray-100 hover:border-blue-500 transition-all duration-200 group hover:-translate-y-1`}
    >
        <div className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center text-white shadow-lg ${color} group-hover:scale-110 transition-transform`}>
            {icon}
        </div>
        <span className="font-semibold text-gray-700 text-sm text-center">{title}</span>
    </button>
);

export default function TeacherDashboard() {
    const router = useRouter();
    const { user, isLoading, isAuthenticated, logout, getMe } = useAuth();
    const [stats, setStats] = useState({
        totalGroups: 0,
        totalStudents: 0,
        subjects: [] as string[]
    });
    const [todayClasses, setTodayClasses] = useState<any[]>([]);

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (user?.role !== 'TEACHER') {
                if (user?.role === 'ADMIN') router.push('/admin');
                else if (user?.role === 'SECRETARY') router.push('/secretary');
                else router.push('/');
            } else {
                if (user.teacher?.id) {
                    fetchStats(user.teacher.id);
                    fetchTodaySchedule(user.teacher.id);
                } else {
                    getMe();
                }
            }
        }
    }, [isLoading, isAuthenticated, user, router, getMe]);

    const fetchStats = async (teacherId: string) => {
        try {
            const token = localStorage.getItem('accessToken');
            const { default: axios } = await import('axios');
            const response = await axios.get(`http://localhost:5000/teachers/${teacherId}/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchTodaySchedule = async (teacherId: string) => {
        // Mock schedule for now - you can implement backend endpoint later
        const mockSchedule = [
            {
                className: 'Mathématiques - Groupe A',
                category: 'Lycée',
                startTime: '08:30',
                endTime: '10:30',
                room: 'Salle 101'
            },
            {
                className: 'Physique - Groupe B',
                category: 'Lycée',
                startTime: '14:00',
                endTime: '16:00',
                room: 'Labo 2'
            }
        ];
        setTodayClasses(mockSchedule);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!isAuthenticated || user?.role !== 'TEACHER') {
        return null;
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Top Navigation Bar */}
            <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
                                Espace Enseignant
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden md:block text-right">
                                <p className="text-sm font-semibold text-slate-700">{user?.name}</p>
                                <p className="text-xs text-slate-500">Enseignant</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
                                {user?.name?.charAt(0) || 'E'}
                            </div>
                            <button
                                onClick={() => {
                                    logout();
                                    router.push('/login');
                                }}
                                className="ml-2 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                title="Se déconnecter"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Header Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Mes Groupes"
                        value={stats.totalGroups}
                        icon={<BookCopy size={28} />}
                        color="text-blue-600"
                        onClick={() => router.push('/teacher/groups')}
                    />
                    <StatCard
                        title="Mes Étudiants"
                        value={stats.totalStudents}
                        icon={<Users size={28} />}
                        color="text-indigo-600"
                    />
                    <StatCard
                        title="Cours Aujourd'hui"
                        value={todayClasses.length}
                        icon={<Clock size={28} />}
                        color="text-amber-600"
                    />
                    <StatCard
                        title="Matières"
                        value={stats.subjects.length || 0}
                        icon={<BookOpen size={28} />}
                        color="text-emerald-600"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Schedule & Quick Actions */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Today's Schedule */}
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <Calendar className="text-blue-600" size={24} />
                                    Emploi du Temps <span className="text-sm font-normal text-gray-500">({new Date().toLocaleDateString('fr-FR')})</span>
                                </h2>
                            </div>

                            {todayClasses.length > 0 ? (
                                <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
                                    {todayClasses.map((cls, idx) => (
                                        <div key={idx} className="mb-8 ml-6 relative group">
                                            <span className="absolute -left-[31px] top-4 flex h-4 w-4 items-center justify-center rounded-full bg-white ring-4 ring-blue-200">
                                                <span className="h-2 w-2 rounded-full bg-blue-600"></span>
                                            </span>
                                            <div className="flex flex-col sm:flex-row sm:items-center bg-gray-50 p-4 rounded-xl hover:bg-blue-50 transition-colors border border-gray-100">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-bold text-gray-900">{cls.className}</h3>
                                                    <p className="text-sm text-gray-500">{cls.category}</p>
                                                </div>
                                                <div className="mt-2 sm:mt-0 flex items-center gap-4 text-sm text-gray-600">
                                                    <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm">
                                                        <Clock size={16} className="text-amber-500" />
                                                        {cls.startTime} - {cls.endTime}
                                                    </div>
                                                    <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm">
                                                        <MapPin size={16} className="text-red-500" />
                                                        {cls.room}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 bg-gray-50 rounded-xl">
                                    <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
                                    <p className="text-gray-500">Aucun cours aujourd'hui</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Actions Grid */}
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Actions Rapides</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <QuickAction
                                    title="Faire l'Appel"
                                    icon={<UserCheck size={24} />}
                                    color="bg-gradient-to-br from-green-400 to-emerald-600"
                                    onClick={() => router.push('/teacher/attendance')}
                                />
                                <QuickAction
                                    title="Ajouter Devoir"
                                    icon={<PlusCircle size={24} />}
                                    color="bg-gradient-to-br from-blue-400 to-indigo-600"
                                    onClick={() => router.push('/teacher/homework')}
                                />
                                <QuickAction
                                    title="Mes Cours"
                                    icon={<BookOpen size={24} />}
                                    color="bg-gradient-to-br from-purple-400 to-fuchsia-600"
                                    onClick={() => router.push('/teacher/groups')}
                                />
                                <QuickAction
                                    title="Mes Groupes"
                                    icon={<BookCopy size={24} />}
                                    color="bg-gradient-to-br from-amber-400 to-orange-600"
                                    onClick={() => router.push('/teacher/groups')}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Recent Activity */}
                    <div className="space-y-8">
                        <div className="bg-white rounded-2xl shadow-lg p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800">Activité Récente</h2>
                                <button className="text-blue-600 hover:text-blue-800">
                                    <ChevronRight size={20} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 rounded-xl bg-gray-50 border-l-4 border-blue-600 hover:bg-gray-100 transition-colors">
                                    <h4 className="font-bold text-gray-800">Nouveau groupe assigné</h4>
                                    <p className="text-xs text-gray-500 mt-1">Groupe A - Mathématiques</p>
                                    <div className="flex justify-between items-center mt-3 text-xs">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <Calendar size={12} /> Aujourd'hui
                                        </span>
                                    </div>
                                </div>

                                <p className="text-center text-gray-500 py-4 text-sm">Plus d'activités à venir...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
