import prisma from '../../config/database';

interface CreatePaymentData {
    studentId: string;
    amount: number;
    method: string;
    note?: string;
    date?: Date;
}

import { createTransaction } from '../transactions/transactions.service';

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
