import prisma from '../../config/database';

interface CreateStudentData {
    name: string;
    surname: string;
    phone?: string;
    email?: string;
    cin?: string;
    address?: string;
    birthDate?: Date;
    birthPlace?: string;
    fatherName?: string;
    motherName?: string;
    schoolLevel?: string;
    currentSchool?: string;
    subjects?: any;
    photo?: string;
}

interface UpdateStudentData {
    name?: string;
    surname?: string;
    phone?: string;
    email?: string;
    cin?: string;
    address?: string;
    birthDate?: Date;
    birthPlace?: string;
    fatherName?: string;
    motherName?: string;
    schoolLevel?: string;
    currentSchool?: string;
    subjects?: any;
    photo?: string;
}

export const createStudent = async (data: CreateStudentData & { inscriptionFee?: number; amountPaid?: number }) => {
    return await prisma.$transaction(async (tx) => {
        // 1. Create Student
        const student = await tx.student.create({
            data: {
                name: data.name,
                surname: data.surname,
                phone: data.phone,
                email: data.email,
                cin: data.cin,
                address: data.address,
                birthDate: data.birthDate,
                birthPlace: data.birthPlace,
                fatherName: data.fatherName,
                motherName: data.motherName,
                schoolLevel: data.schoolLevel,
                currentSchool: data.currentSchool,
                subjects: data.subjects,
                photo: data.photo,
            },
        });

        // 2. Create Inscription if fee is provided
        if (data.inscriptionFee !== undefined) {
            await tx.inscription.create({
                data: {
                    studentId: student.id,
                    type: 'SOUTIEN',
                    category: data.schoolLevel || 'Unknown',
                    amount: data.inscriptionFee,
                    date: new Date(),
                    note: 'Inscription initiale',
                },
            });
        }

        // 3. Create Payment if amount is provided
        if (data.amountPaid !== undefined && data.amountPaid > 0) {
            await tx.payment.create({
                data: {
                    studentId: student.id,
                    amount: data.amountPaid,
                    method: 'CASH', // Default to CASH for now
                    date: new Date(),
                    note: 'Paiement à l\'inscription',
                },
            });
        }

        return student;
    });
};

export const getAllStudents = async () => {
    const students = await prisma.student.findMany({
        orderBy: {
            createdAt: 'desc',
        },
    });

    return students;
};

export const getStudentById = async (id: string) => {
    const student = await prisma.student.findUnique({
        where: { id },
        include: {
            inscriptions: true,
            payments: true,
            attendances: true,
        },
    });

    if (!student) {
        throw new Error('Student not found');
    }

    return student;
};

export const updateStudent = async (id: string, data: UpdateStudentData) => {
    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
        where: { id },
    });

    if (!existingStudent) {
        throw new Error('Student not found');
    }

    const student = await prisma.student.update({
        where: { id },
        data,
    });

    return student;
};

export const deleteStudent = async (id: string) => {
    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
        where: { id },
    });

    if (!existingStudent) {
        throw new Error('Student not found');
    }

    await prisma.student.delete({
        where: { id },
    });

    return { message: 'Student deleted successfully' };
};

export const getStudentAnalytics = async () => {
    const totalStudents = await prisma.student.count();
    const totalInscriptions = await prisma.inscription.count({
        where: { type: 'SOUTIEN' }
    });
    const revenue = await prisma.inscription.aggregate({
        where: { type: 'SOUTIEN' },
        _sum: { amount: true }
    });

    // Get recent inscriptions
    const recentInscriptions = await prisma.inscription.findMany({
        where: { type: 'SOUTIEN' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
            student: true
        }
    });

    return {
        totalStudents,
        totalInscriptions,
        totalRevenue: revenue._sum.amount || 0,
        recentInscriptions
    };
};
