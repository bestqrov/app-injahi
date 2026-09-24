import api from '../api';

export interface TuitionRow {
    studentId: string;
    student: { id: string; name: string; surname: string };
    groupId?: string | null;
    subjectKey: string;
    subjectLabel: string;
    month: string;
    amountDue: number;
    amountPaid: number;
    status: 'PENDING' | 'PARTIAL' | 'PAID';
    subjectMismatch?: boolean;
}

export const tuitionsService = {
    getByGroup: async (groupId: string, month: string): Promise<TuitionRow[]> => {
        const response = await api.get(`/tuitions/group/${groupId}`, { params: { month } });
        return response.data.data;
    },

    getByStudent: async (studentId: string): Promise<TuitionRow[]> => {
        const response = await api.get(`/tuitions/student/${studentId}`);
        return response.data.data;
    },

    mark: async (data: {
        studentId: string;
        subjectKey: string;
        subjectLabel: string;
        groupId?: string | null;
        month: string;
        amountPaid: number;
        method: string;
        note?: string;
    }): Promise<TuitionRow> => {
        const response = await api.post('/tuitions/mark', data);
        return response.data.data;
    },
};
