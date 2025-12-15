'use client';

import { Users, Briefcase, TrendingUp, DollarSign, Building } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getStudents } from '@/lib/services/students';
import Calendar from '@/components/Calendar';

interface Receipt {
    id: string;
    receiptNumber: string;
    receiptType: string;
    issuedTo: string;
    phoneNumber: string;
    paymentMethod: string;
    checkNumber?: string;
    totalAmount: number;
    amountPaid: number;
    items: { description: string; amount: number }[];
    createdAt: string;
}

export default function AdminDashboard() {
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
        salariesThisMonth: 0,
    });

    const [estimatedFee, setEstimatedFee] = useState({
        estimation: 0,
        collections: 0,
        remainings: 0,
    });

    const [schoolProfile, setSchoolProfile] = useState({
        name: 'INSTITUT INJAHI',
        logo: null as string | null
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();

        // Refresh when page becomes visible
        const handleVisibilityChange = () => {
            if (!document.hidden) {
                loadDashboardData();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Also refresh every 30 seconds
        const interval = setInterval(loadDashboardData, 30000);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            clearInterval(interval);
        };
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Get current month/year
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            // Load students from API
            let totalStudents = 0;
            let studentsThisMonth = 0;
            try {
                const students = await getStudents();
                totalStudents = students.length;

                // Count students added this month (if createdAt exists)
                studentsThisMonth = students.filter((student: any) => {
                    if (student.createdAt) {
                        const createdDate = new Date(student.createdAt);
                        return createdDate.getMonth() === currentMonth &&
                            createdDate.getFullYear() === currentYear;
                    }
                    return false;
                }).length;
            } catch (error) {
                console.error('Failed to load students:', error);
            }

            // Load professors from localStorage
            let totalProfessors = 0;
            const storedProfessors = localStorage.getItem('professors');
            if (storedProfessors) {
                const professors = JSON.parse(storedProfessors);
                totalProfessors = professors.length;
            }

            // Load secretaries (if stored separately) or count from users
            let totalSecretaries = 0;
            const storedSecretaries = localStorage.getItem('secretaires');
            if (storedSecretaries) {
                const secretaries = JSON.parse(storedSecretaries);
                totalSecretaries = secretaries.length;
            }

            const totalEmployees = totalProfessors + totalSecretaries;

            // Load receipts from localStorage
            let totalRevenue = 0;
            let revenueThisMonth = 0;
            let totalCollections = 0;
            let collectionsThisMonth = 0;
            let totalRemaining = 0;
            let remainingThisMonth = 0;

            const storedReceipts = localStorage.getItem('receipts');
            if (storedReceipts) {
                const receipts: Receipt[] = JSON.parse(storedReceipts);

                receipts.forEach(receipt => {
                    const receiptDate = new Date(receipt.createdAt);
                    const isThisMonth = receiptDate.getMonth() === currentMonth &&
                        receiptDate.getFullYear() === currentYear;

                    // Total revenue (all receipts)
                    totalRevenue += receipt.totalAmount;
                    if (isThisMonth) {
                        revenueThisMonth += receipt.totalAmount;
                    }

                    // Collections (amount paid)
                    totalCollections += receipt.amountPaid;
                    if (isThisMonth) {
                        collectionsThisMonth += receipt.amountPaid;
                    }

                    // Remaining (unpaid amount)
                    const remaining = receipt.totalAmount - receipt.amountPaid;
                    totalRemaining += remaining;
                    if (isThisMonth) {
                        remainingThisMonth += remaining;
                    }
                });
            }

            // Load transactions from localStorage
            let transactionIncome = 0;
            let transactionIncomeThisMonth = 0;
            let transactionExpense = 0;
            let transactionExpenseThisMonth = 0;

            const storedTransactions = localStorage.getItem('transactions');
            if (storedTransactions) {
                const transactions = JSON.parse(storedTransactions);

                transactions.forEach((transaction: any) => {
                    const transactionDate = new Date(transaction.date);
                    const isThisMonth = transactionDate.getMonth() === currentMonth &&
                        transactionDate.getFullYear() === currentYear;

                    if (transaction.type === 'INCOME') {
                        transactionIncome += transaction.amount;
                        if (isThisMonth) {
                            transactionIncomeThisMonth += transaction.amount;
                        }
                    } else if (transaction.type === 'EXPENSE') {
                        transactionExpense += transaction.amount;
                        if (isThisMonth) {
                            transactionExpenseThisMonth += transaction.amount;
                        }
                    }
                });
            }

            // Load salary payments from localStorage
            let salaryExpense = 0;
            let salaryExpenseThisMonth = 0;

            const storedSalaryPayments = localStorage.getItem('salary-payments');
            if (storedSalaryPayments) {
                const salaryPayments = JSON.parse(storedSalaryPayments);

                salaryPayments.forEach((payment: any) => {
                    // Only count paid salaries
                    if (payment.status === 'PAID' || payment.status === 'PARTIAL') {
                        const paidAmount = payment.paidAmount || 0;
                        salaryExpense += paidAmount;

                        // Check if payment is from this month
                        const [year, month] = payment.month.split('-');
                        if (parseInt(year) === currentYear && parseInt(month) === currentMonth + 1) {
                            salaryExpenseThisMonth += paidAmount;
                        }
                    }
                });
            }

            // Calculate total revenue (receipts + transaction income)
            const finalTotalRevenue = totalRevenue + transactionIncome;
            const finalRevenueThisMonth = revenueThisMonth + transactionIncomeThisMonth;

            // Calculate profit (collections + transaction income - expenses - salaries)
            const finalProfit = totalCollections + transactionIncome - transactionExpense - salaryExpense;
            const finalProfitThisMonth = collectionsThisMonth + transactionIncomeThisMonth - transactionExpenseThisMonth - salaryExpenseThisMonth;

            // Update stats
            setStats({
                totalStudents,
                studentsThisMonth,
                totalEmployees,
                employeesThisMonth: 0,
                revenue: finalTotalRevenue,
                revenueThisMonth: finalRevenueThisMonth,
                profit: finalProfit,
                profitThisMonth: finalProfitThisMonth,
                salaries: salaryExpense,
                salariesThisMonth: salaryExpenseThisMonth
            });

            // Update estimated fee for this month
            setEstimatedFee({
                estimation: finalRevenueThisMonth,
                collections: collectionsThisMonth + transactionIncomeThisMonth,
                remainings: remainingThisMonth,
            });

        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }

        // Load school profile
        const storedProfile = localStorage.getItem('school-profile');
        if (storedProfile) {
            try {
                const profile = JSON.parse(storedProfile);
                setSchoolProfile({
                    name: profile.schoolName || 'INSTITUT INJAHI',
                    logo: profile.logo || profile.logoUrl || null
                });
            } catch (e) {
                console.error('Error loading profile', e);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    {schoolProfile.logo ? (
                        <img
                            src={schoolProfile.logo}
                            alt="School Logo"
                            className="w-16 h-16 object-contain"
                        />
                    ) : (
                        <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                            <Building size={32} />
                        </div>
                    )}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Bienvenue à {schoolProfile.name}
                        </h1>
                        <p className="text-gray-500 capitalize">
                            {new Date().toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Calendar Section */}
            <Calendar />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Revenue */}
                <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <TrendingUp size={40} className="opacity-80" />
                    </div>
                    <h3 className="text-sm font-medium opacity-90 mb-1">Total Revenue</h3>
                    <p className="text-4xl font-bold mb-2">
                        {stats.revenue.toFixed(0)}<span className="text-lg ml-1">.00 MAD</span>
                    </p>
                    <p className="text-sm opacity-80">
                        <span className="font-semibold">{stats.revenueThisMonth.toFixed(0)}.00 MAD</span> This Month
                    </p>
                </div>

                {/* Salaires This Month */}
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <Users size={40} className="opacity-80" />
                    </div>
                    <h3 className="text-sm font-medium opacity-90 mb-1">Salaires (Ce Mois)</h3>
                    <p className="text-4xl font-bold mb-2">
                        {stats.salariesThisMonth?.toFixed(0) || '0'}<span className="text-lg ml-1">.00 MAD</span>
                    </p>
                    <p className="text-sm opacity-80">
                        Total Salaires: <span className="font-semibold">{stats.salaries?.toFixed(0) || '0'}.00 MAD</span>
                    </p>
                </div>

                {/* Total Profit */}
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <DollarSign size={40} className="opacity-80" />
                    </div>
                    <h3 className="text-sm font-medium opacity-90 mb-1">Total Profit</h3>
                    <p className="text-4xl font-bold mb-2">
                        {stats.profit.toFixed(0)}<span className="text-lg ml-1">.00 MAD</span>
                    </p>
                    <p className="text-sm opacity-80">
                        Global Net Profit
                    </p>
                </div>

                {/* Bénéfice This Month */}
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <TrendingUp size={40} className="opacity-80" />
                    </div>
                    <h3 className="text-sm font-medium opacity-90 mb-1">Bénéfice (Ce Mois)</h3>
                    <p className="text-4xl font-bold mb-2">
                        {stats.profitThisMonth.toFixed(0)}<span className="text-lg ml-1">.00 MAD</span>
                    </p>
                    <p className="text-sm opacity-80">
                        Entrées - Sorties (Ce Mois)
                    </p>
                </div>
            </div>


        </div>
    );
}
