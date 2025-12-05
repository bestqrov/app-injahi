import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanTeachers() {
    try {
        console.log('🧹 Cleaning existing teachers and groups...');

        // Delete all groups first (they reference teachers)
        const deletedGroups = await prisma.group.deleteMany({});
        console.log(`   Deleted ${deletedGroups.count} groups`);

        // Delete all teachers
        const deletedTeachers = await prisma.teacher.deleteMany({});
        console.log(`   Deleted ${deletedTeachers.count} teachers`);

        console.log('✅ Cleanup complete!');
    } catch (error) {
        console.error('❌ Error cleaning data:', error);
    } finally {
        await prisma.$disconnect();
    }
}

cleanTeachers();
