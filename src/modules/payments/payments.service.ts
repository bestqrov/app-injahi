import prisma from '../../config/database';

interface CreatePaymentData {
    studentId: string;
    amount: number;
    method: string;
    note?: string;
    date?: Date;
}

import { createTransaction, getMonthlyTransactionStats } from '../transactions/transactions.service';
import { calculateMonthlyTeacherExpenses } from '../teachers/teachers.service';

export const createPayment = async (data: CreatePaymentData) => {
    const { studentId, amount, method, note, date } = data;

    // Check if student exists
    const student = await prisma.student.findUnique({
        where: { id: studentId },
    });

    if (!student) {
        throw new Error('Student not found');
    }

    const payment = await prisma.payment.create({
        data: {
            studentId,
            amount,
            method,
            note,
            date: date || new Date(),
        },
        include: {
            student: true,
        },
    });

    // Automatically create an INCOME transaction
    await createTransaction({
        type: 'INCOME',
        amount: amount,
        category: 'Paiement Scolarité',
        description: `Paiement de ${student.name} ${student.surname} (${method})`,
        date: date || new Date(),
    });

    return payment;
};

export const getAllPayments = async () => {
    const payments = await prisma.payment.findMany({
        include: {
            student: true,
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    return payments;
};

export const getPaymentById = async (id: string) => {
    const payment = await prisma.payment.findUnique({
        where: { id },
        include: {
            student: true,
        },
    });

    if (!payment) {
        throw new Error('Payment not found');
    }

    return payment;
};

// Payment has no type/category column of its own, so "is this Soutien or
// Formation money" is inferred from the note every payment-creating code
// path already writes — this is the one place that mapping is defined, so
// every consumer (dashboard, cash-flow detail, analytics) agrees:
//   - "Mensualité ..."                         -> markTuitionPayment (tuitions.service.ts)
//   - "Paiement à l'inscription"                -> createStudent (students.service.ts, Soutien registration only — Formation registration never sets amountPaid there)
//   - "Paiement pour inscription: SOUTIEN ..."   -> createInscription (inscriptions.service.ts)
//   - "Paiement pour inscription: FORMATION ..." -> createInscription (inscriptions.service.ts)
//   - "[recu:Soutien:...] ..." / "[recu:Formation:...] ..." -> reçu reconciliation (admin/finance/recu page)
// Anything else (generic manual entries with no recognizable tag) is "OTHER".
export type PaymentCategory = 'SOUTIEN' | 'FORMATION' | 'OTHER';

export const classifyPaymentNote = (note: string | null | undefined): PaymentCategory => {
    if (!note) return 'OTHER';
    if (note.startsWith('Mensualité')) return 'SOUTIEN';
    if (note.startsWith("Paiement à l'inscription")) return 'SOUTIEN';
    if (note.startsWith('Paiement pour inscription: SOUTIEN')) return 'SOUTIEN';
    if (note.startsWith('Paiement pour inscription: FORMATION')) return 'FORMATION';
    if (note.startsWith('[recu:Soutien:')) return 'SOUTIEN';
    if (note.startsWith('[recu:Formation:')) return 'FORMATION';
    return 'OTHER';
};

export const getRevenueBreakdownForMonth = async (): Promise<{ soutien: number; formation: number; other: number }> => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const payments = await prisma.payment.findMany({
        where: { date: { gte: startOfMonth, lte: endOfMonth } },
        select: { amount: true, note: true },
    });

    const breakdown = { soutien: 0, formation: 0, other: 0 };
    for (const payment of payments) {
        const category = classifyPaymentNote(payment.note);
        if (category === 'SOUTIEN') breakdown.soutien += payment.amount;
        else if (category === 'FORMATION') breakdown.formation += payment.amount;
        else breakdown.other += payment.amount;
    }
    return breakdown;
};

export const getPaymentAnalytics = async () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    console.log('--- Payment Analytics Debug ---');
    console.log('Start Date:', startOfMonth);
    console.log('End Date:', endOfMonth);

    // Get total payments this month
    const paymentsThisMonth = await prisma.payment.aggregate({
        where: {
            date: {
                gte: startOfMonth,
                lte: endOfMonth
            }
        },
        _sum: {
            amount: true
        }
    });

    console.log('Total Payments Found:', paymentsThisMonth._sum.amount);

    const totalReceived = paymentsThisMonth._sum.amount || 0;

    // Get transaction stats for this month
    const transactionStats = await getMonthlyTransactionStats();

    // Get teacher expenses
    const teacherExpenses = await calculateMonthlyTeacherExpenses();

    // Total expenses should simply be the tracked EXPENSE transactions
    // We should NOT add theoretical teacher expenses to the "Actual Cash Out"
    const totalExpenses = transactionStats.totalExpense;

    const revenueBreakdown = await getRevenueBreakdownForMonth();

    return {
        totalReceivedMonth: totalReceived,
        totalExpenses: totalExpenses,
        totalIncome: transactionStats.totalIncome,
        teacherExpenses: teacherExpenses.totalTeacherExpenses, // Keep this as "Projected" or "Liabilities"
        otherExpenses: transactionStats.totalExpense,
        soutienRevenueMonth: revenueBreakdown.soutien,
        formationRevenueMonth: revenueBreakdown.formation,
        otherRevenueMonth: revenueBreakdown.other,
    };
};
