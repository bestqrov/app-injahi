import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const teachersService = {
    // Get all teachers
    async getAllTeachers() {
        return await prisma.teacher.findMany({
            include: {
                groups: true,
            },
            orderBy: {
                name: 'asc',
            },
        });
    },

    // Get teacher by ID
    async getTeacherById(id: string) {
        return await prisma.teacher.findUnique({
            where: { id },
            include: {
                groups: {
                    include: {
                        _count: true,
                    },
                },
            },
        });
    },

    // Create teacher
    async createTeacher(data: {
        name: string;
        email?: string;
        phone?: string;
        subjects?: string[];
    }) {
        return await prisma.teacher.create({
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                subjects: data.subjects || [],
            },
        });
    },

    // Update teacher
    async updateTeacher(
        id: string,
        data: {
            name?: string;
            email?: string;
            phone?: string;
            subjects?: string[];
        }
    ) {
        return await prisma.teacher.update({
            where: { id },
            data,
        });
    },

    // Delete teacher
    async deleteTeacher(id: string) {
        return await prisma.teacher.delete({
            where: { id },
        });
    },

    // Get teacher's groups
    async getTeacherGroups(teacherId: string) {
        return await prisma.group.findMany({
            where: { teacherId },
            orderBy: {
                name: 'asc',
            },
        });
    },

    // Get teacher's students (from all their groups)
    async getTeacherStudents(teacherId: string) {
        const groups = await prisma.group.findMany({
            where: { teacherId },
            select: { studentIds: true },
        });

        // Collect all unique student IDs
        const studentIds = [...new Set(groups.flatMap(g => g.studentIds))];

        // Fetch students
        return await prisma.student.findMany({
            where: {
                id: { in: studentIds },
            },
            orderBy: {
                name: 'asc',
            },
        });
    },

    // Get teacher statistics
    async getTeacherStats(teacherId: string) {
        const groups = await prisma.group.findMany({
            where: { teacherId },
            select: { studentIds: true },
        });

        const uniqueStudentIds = [...new Set(groups.flatMap(g => g.studentIds))];

        return {
            totalGroups: groups.length,
            totalStudents: uniqueStudentIds.length,
            subjects: groups.map(g => g.subject),
        };
    },
};
