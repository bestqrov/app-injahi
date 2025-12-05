'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users,
    GraduationCap,
    TrendingUp,
    DollarSign,
    Calendar as CalendarIcon,
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    CreditCard,
    Activity
} from 'lucide-react';
import { getStudents, getStudentAnalytics } from '@/lib/services/students';
import { getUsers } from '@/lib/services/users';
import { getInscriptions } from '@/lib/services/inscriptions';
import { getPayments } from '@/lib/services/payments';
import { getTransactionStats } from '@/lib/services/transactions';

export default function AdminDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalStudents: 0,
        studentsThisMonth: 0,
        totalEmployees: 0,
        employeesThisMonth: 0,
        revenue: 0,
        revenueThisMonth: 0,
        profit: 0,
        profitThisMonth: 0,
        salaries: 0,
        salariesThisMonth: 0
    });

    const [estimatedFee, setEstimatedFee] = useState({
        estimation: 0,
        collections: 0,
        remainings: 0,
    });

    const [schoolProfile, setSchoolProfile] = useState({
        name: 'Enovazone Acadimeca',
        logo: null as string | null
    });

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            // 1. Fetch Students & Analytics
            const students = await getStudents();
            const studentAnalytics = await getStudentAnalytics();

            const totalStudents = students.length;
            const studentsThisMonth = students.filter((student: any) => {
                if (student.createdAt) {
                    const createdDate = new Date(student.createdAt);
                    return createdDate.getMonth() === currentMonth &&
                        createdDate.getFullYear() === currentYear;
                }
                return false;
            }).length;

            // 2. Fetch Employees (Users with roles other than ADMIN if needed, or specific roles)
            // Assuming 'users' includes employees like professors and secretaries
            const users = await getUsers();
            const employees = users.filter((u: any) => u.role === 'PROFESSOR' || u.role === 'SECRETARY');
            const totalEmployees = employees.length;

            // 3. Fetch Inscriptions (for billed revenue if needed, but we use studentAnalytics for expected revenue)
            // const inscriptions = await getInscriptions();

            // 4. Fetch Payments (Collections)
            const payments = await getPayments();
            const collectionsThisMonth = payments.reduce((sum: number, payment: any) => {
                const paymentDate = new Date(payment.date);
                if (paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear) {
                    return sum + Number(payment.amount);
                }
                return sum;
            }, 0);

            const totalCollections = payments.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0);

            // 5. Fetch Transactions (Income/Expense)
            const transactionStats = await getTransactionStats();
            // Note: getTransactionStats returns totalIncome, totalExpense, netIncome. 
            // If we need monthly specific transaction stats, we might need to fetch all transactions and filter.
            // For now, let's assume we want to show global stats or estimate monthly based on available data.
            // To be precise, let's fetch all transactions if needed, but getTransactionStats is efficient.
            // Let's use the stats for global and maybe 0 for monthly if not available, or improve backend later.

            // For "Revenue", user wants "Price of matiere". 
            // studentAnalytics.totalRevenue now returns the sum of subject prices for all students (Monthly Expected Revenue).
            const monthlyExpectedRevenue = studentAnalytics.totalRevenue;

            // Profit Calculation
            // Profit = Collections (what we actually got) + Other Income - Expenses
            // For this month:
            const profitThisMonth = collectionsThisMonth; // - expenses this month (need to fetch expenses)

            // Let's keep it simple and consistent with previous logic but using API data

            setStats({
                totalStudents,
                studentsThisMonth,
                totalEmployees,
                employeesThisMonth: 0, // Need employee creation date to calculate this
                revenue: monthlyExpectedRevenue, // Expected monthly revenue based on subjects
                revenueThisMonth: monthlyExpectedRevenue, // Assuming steady state
                profit: totalCollections + transactionStats.netIncome, // Total profit over time
                profitThisMonth: profitThisMonth, // Cash flow this month
                salaries: 0, // Need salary data
                salariesThisMonth: 0
            });

            setEstimatedFee({
                estimation: monthlyExpectedRevenue,
                collections: collectionsThisMonth,
                remainings: monthlyExpectedRevenue - collectionsThisMonth,
            });

            // Load school profile
            const storedProfile = localStorage.getItem('school-profile');
            if (storedProfile) {
                try {
                    const profile = JSON.parse(storedProfile);
                    setSchoolProfile({
                        name: profile.schoolName || 'Enovazone Acadimeca',
                        logo: profile.logo || profile.logoUrl || null
                    });
                } catch (e) {
                    console.error('Error parsing profile', e);
                }
            }

        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }: any) => (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
                    <Icon className={color.replace('bg-', 'text-')} size={24} />
                </div>
                {trend && (
                    <span className={`flex items-center text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trend > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
    );

    if (loading) return <div className="p-8 text-center text-gray-500">Chargement du tableau de bord...</div>;

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black opacity-10 rounded-full -ml-10 -mb-10 blur-xl"></div>

                <div className="relative z-10 flex items-center gap-6">
                    {schoolProfile.logo ? (
                        <img
                            src={schoolProfile.logo}
                            alt="Logo"
                            className="w-24 h-24 rounded-2xl bg-white p-2 object-contain shadow-lg"
                        />
                    ) : (
                        <div className="w-24 h-24 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                            <GraduationCap size={40} />
                        </div>
                    )}
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Bienvenue sur {schoolProfile.name}</h1>
                        <p className="text-blue-100 text-lg">Tableau de bord administratif</p>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Étudiants"
                    value={stats.totalStudents}
                    icon={GraduationCap}
                    color="bg-blue-500"
                    trend={stats.studentsThisMonth > 0 ? ((stats.studentsThisMonth / stats.totalStudents) * 100).toFixed(1) : 0}
                    subtitle={`${stats.studentsThisMonth} nouveaux ce mois`}
                />
                <StatCard
                    title="Personnel"
                    value={stats.totalEmployees}
                    icon={Users}
                    color="bg-purple-500"
                    subtitle="Professeurs & Secrétaires"
                />
                <StatCard
                    title="Revenu Récurrent Mensuel"
                    value={`${stats.revenue} DH`}
                    icon={DollarSign}
                    color="bg-green-500"
                    subtitle="Basé sur les inscriptions"
                />
                <StatCard
                    title="Encaissé ce Mois"
                    value={`${stats.profitThisMonth} DH`}
                    icon={TrendingUp}
                    color="bg-orange-500"
                    subtitle="Total encaissé"
                />
            </div>

            {/* Financial Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart Area */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-800">Aperçu Financier (Ce Mois)</h3>
                        <select className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 text-sm">
                            <option>Ce mois</option>
                            <option>Cette année</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                            <div className="flex items-center gap-2 mb-2">
                                <Wallet className="text-blue-600" size={18} />
                                <span className="text-sm font-medium text-blue-900">Estimé</span>
                            </div>
                            <p className="text-2xl font-bold text-blue-700">{estimatedFee.estimation} DH</p>
                        </div>
                        <div className="p-4 rounded-xl bg-green-50 border border-green-100">
                            <div className="flex items-center gap-2 mb-2">
                                <CreditCard className="text-green-600" size={18} />
                                <span className="text-sm font-medium text-green-900">Encaissé</span>
                            </div>
                            <p className="text-2xl font-bold text-green-700">{estimatedFee.collections} DH</p>
                        </div>
                        <div className="p-4 rounded-xl bg-red-50 border border-red-100">
                            <div className="flex items-center gap-2 mb-2">
                                <Activity className="text-red-600" size={18} />
                                <span className="text-sm font-medium text-red-900">Reste</span>
                            </div>
                            <p className="text-2xl font-bold text-red-700">{estimatedFee.remainings} DH</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative pt-1">
                        <div className="flex mb-2 items-center justify-between">
                            <div>
                                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                                    Taux de recouvrement
                                </span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs font-semibold inline-block text-blue-600">
                                    {estimatedFee.estimation > 0
                                        ? Math.round((estimatedFee.collections / estimatedFee.estimation) * 100)
                                        : 0}%
                                </span>
                            </div>
                        </div>
                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
                            <div
                                style={{ width: `${estimatedFee.estimation > 0 ? (estimatedFee.collections / estimatedFee.estimation) * 100 : 0}%` }}
                                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-500"
                            ></div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions / Calendar */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Calendrier</h3>
                    <div className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <span className="font-bold text-gray-700">
                                {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                            </span>
                            <CalendarIcon size={20} className="text-gray-400" />
                        </div>
                        {/* Simple Calendar Grid Placeholder */}
                        <div className="grid grid-cols-7 gap-2 text-center text-sm">
                            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => (
                                <div key={d} className="text-gray-400 font-medium">{d}</div>
                            ))}
                            {Array.from({ length: 30 }).map((_, i) => (
                                <div
                                    key={i}
                                    className={`p-2 rounded-lg ${i + 1 === new Date().getDate()
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'hover:bg-gray-200 text-gray-600'
                                        }`}
                                >
                                    {i + 1}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
