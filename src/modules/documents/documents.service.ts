import prisma from '../../config/database';

export const getSoutienStudents = async () => {
    const students = await prisma.student.findMany({
        include: {
            inscriptions: {
                where: {
                    type: 'SOUTIEN'
                },
                orderBy: {
                    date: 'desc'
                },
                take: 1
            },
            payments: {
                orderBy: {
                    date: 'desc'
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    return students;
};

export const getStudentDocument = async (studentId: string) => {
    const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
            inscriptions: {
                where: {
                    type: 'SOUTIEN'
                },
                orderBy: {
                    date: 'desc'
                }
            },
            payments: {
                orderBy: {
                    date: 'desc'
                }
            }
        }
    });

    if (!student) {
        throw new Error('Student not found');
    }

    return student;
};
