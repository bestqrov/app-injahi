import prisma from '../../config/database';
import { createPayment } from '../payments/payments.service';

export const normalizeSubjectKey = (label: string): string =>
    label
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/\s+/g, '_');

export const getAcademicMonths = (academicYear?: string): string[] => {
    let startYear: number;
    if (academicYear && /^\d{4}-\d{4}$/.test(academicYear)) {
        startYear = parseInt(academicYear.split('-')[0], 10);
    } else {
        const now = new Date();
        // If we're in Jan-Aug, the academic year started the previous September.
        startYear = now.getMonth() < 8 ? now.getFullYear() - 1 : now.getFullYear();
    }

    const months: string[] = [];
    // September (month index 8) of startYear through June (month index 5) of startYear+1
    for (let i = 0; i < 10; i++) {
        const monthIndex = (8 + i) % 12; // 8=Sep ... 11=Dec, 0=Jan ... 5=Jun
        const year = monthIndex >= 8 ? startYear : startYear + 1;
        months.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}`);
    }
    return months;
};

const resolveAmountDue = async (student: any, subjectKey: string, subjectLabel: string): Promise<number> => {
    const subjects = (student.subjects || {}) as Record<string, number>;
    if (subjects[subjectKey] !== undefined) return Number(subjects[subjectKey]) || 0;

    if (student.schoolLevel) {
        const pricing = await prisma.pricing.findFirst({
            where: {
                category: 'SOUTIEN',
                level: student.schoolLevel,
                subject: subjectLabel,
                active: true,
            },
        });
        if (pricing) return pricing.price;
    }

    return 0;
};

interface TuitionRow {
    studentId: string;
    student: { id: string; name: string; surname: string };
    groupId?: string | null;
    subjectKey: string;
    subjectLabel: string;
    month: string;
    amountDue: number;
    amountPaid: number;
    status: 'PENDING' | 'PARTIAL' | 'PAID';
}

const toRow = (
    student: any,
    subjectKey: string,
    subjectLabel: string,
    month: string,
    groupId: string | null,
    amountDue: number,
    existing: { amountPaid: number; status: 'PENDING' | 'PARTIAL' | 'PAID' } | undefined
): TuitionRow => ({
    studentId: student.id,
    student: { id: student.id, name: student.name, surname: student.surname },
    groupId,
    subjectKey,
    subjectLabel,
    month,
    amountDue,
    amountPaid: existing?.amountPaid ?? 0,
    status: existing?.status ?? 'PENDING',
});

export const getGroupTuitionStatus = async (groupId: string, month: string): Promise<TuitionRow[]> => {
    const group = await prisma.group.findUnique({
        where: { id: groupId },
        include: { students: true },
    });
    if (!group) throw new Error('Group not found');
    if (!group.subject) throw new Error('Group has no subject configured');

    const subjectLabel = group.subject;
    const subjectKey = normalizeSubjectKey(subjectLabel);

    const existingRows = await prisma.monthlyTuition.findMany({
        where: {
            month,
            subjectKey,
            studentId: { in: group.students.map((s) => s.id) },
        },
    });
    const existingByStudent = new Map(existingRows.map((r) => [r.studentId, r]));

    const rows: TuitionRow[] = [];
    for (const student of group.students) {
        const amountDue = await resolveAmountDue(student, subjectKey, subjectLabel);
        rows.push(toRow(student, subjectKey, subjectLabel, month, groupId, amountDue, existingByStudent.get(student.id)));
    }
    return rows;
};

export const getStudentTuitionGrid = async (studentId: string, academicYear?: string): Promise<TuitionRow[]> => {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new Error('Student not found');

    const subjects = (student.subjects || {}) as Record<string, number>;
    const subjectKeys = Object.keys(subjects);
    if (subjectKeys.length === 0) return [];

    const months = getAcademicMonths(academicYear);

    const existingRows = await prisma.monthlyTuition.findMany({
        where: { studentId, subjectKey: { in: subjectKeys }, month: { in: months } },
    });
    const existingByKey = new Map(existingRows.map((r) => [`${r.subjectKey}::${r.month}`, r]));

    const rows: TuitionRow[] = [];
    for (const subjectKey of subjectKeys) {
        const amountDue = Number(subjects[subjectKey]) || 0;
        for (const month of months) {
            rows.push(
                toRow(student, subjectKey, subjectKey, month, null, amountDue, existingByKey.get(`${subjectKey}::${month}`))
            );
        }
    }
    return rows;
};

interface MarkPaymentData {
    studentId: string;
    subjectKey: string;
    subjectLabel: string;
    groupId?: string | null;
    month: string;
    amountPaid: number;
    method: string;
    note?: string;
}

export const markTuitionPayment = async (data: MarkPaymentData) => {
    const { studentId, subjectKey, subjectLabel, groupId, month, amountPaid, method, note } = data;

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new Error('Student not found');

    const amountDue = await resolveAmountDue(student, subjectKey, subjectLabel);

    const existing = await prisma.monthlyTuition.findUnique({
        where: { studentId_subjectKey_month: { studentId, subjectKey, month } },
    });

    const previousPaid = existing?.amountPaid ?? 0;
    const delta = amountPaid - previousPaid;
    if (delta <= 0) {
        throw new Error('Le nouveau montant doit être supérieur au montant déjà payé');
    }

    // Record the money received FIRST. If this throws, nothing else has
    // changed yet, so the caller can safely retry with the same amount —
    // no stuck state where MonthlyTuition looks paid but no Payment exists.
    await createPayment({
        studentId,
        amount: delta,
        method,
        note: `Mensualité ${subjectLabel} - ${month}${note ? ` (${note})` : ''}`,
    });

    // Apply the collected delta as an atomic increment (not a snapshot
    // overwrite) so concurrent marks add up correctly instead of one
    // clobbering the other's amountPaid.
    const record = existing
        ? await prisma.monthlyTuition.update({
              where: { studentId_subjectKey_month: { studentId, subjectKey, month } },
              data: {
                  amountPaid: { increment: delta },
                  method,
                  note,
                  paymentDate: new Date(),
              },
          })
        : await prisma.monthlyTuition.create({
              data: {
                  studentId,
                  subjectKey,
                  subjectLabel,
                  groupId: groupId || null,
                  month,
                  amountDue,
                  amountPaid,
                  status: 'PENDING',
                  method,
                  note,
                  paymentDate: new Date(),
              },
          });

    const finalStatus = record.amountPaid >= amountDue && amountDue > 0 ? 'PAID' : record.amountPaid > 0 ? 'PARTIAL' : 'PENDING';
    if (finalStatus !== record.status) {
        return prisma.monthlyTuition.update({
            where: { id: record.id },
            data: { status: finalStatus },
        });
    }
    return record;
};
