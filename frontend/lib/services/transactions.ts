import api from '../api';
import type { ApiResponse } from '@/types';

export interface Transaction {
    id: string;
    type: 'INCOME' | 'EXPENSE';
    amount: number;
    category: string;
    description?: string;
    date: string;
    createdAt: string;
}

export interface TransactionStats {
    totalIncome: number;
    totalExpense: number;
    netIncome: number;
}

export async function getTransactions(): Promise<Transaction[]> {
    const response = await api.get<ApiResponse<Transaction[]>>('/transactions');
    return response.data.data;
}

export async function getTransactionStats(): Promise<TransactionStats> {
    const response = await api.get<ApiResponse<TransactionStats>>('/transactions/stats');
    return response.data.data;
}

export async function createTransaction(data: Partial<Transaction>): Promise<Transaction> {
    const response = await api.post<ApiResponse<Transaction>>('/transactions', data);
    return response.data.data;
}

export async function deleteTransaction(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
}
