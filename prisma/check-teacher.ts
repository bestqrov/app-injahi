import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkTeacher() {
    try {
        console.log('🔍 Checking for teacher in database...\n');

        // Check User table
        const user = await prisma.user.findUnique({
            where: { email: 'abderhmanozgou@arwaeduc.edu' },
            include: { teacher: true },
        });

        if (user) {
            console.log('✅ User found in database:');
            console.log(`   ID: ${user.id}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Name: ${user.name}`);
            console.log(`   Role: ${user.role}`);
            console.log(`   Password Hash: ${user.password.substring(0, 20)}...`);
            console.log(`   Has Teacher Profile: ${user.teacher ? 'Yes' : 'No'}`);

            if (user.teacher) {
                console.log('\n✅ Teacher profile:');
                console.log(`   Teacher ID: ${user.teacher.id}`);
                console.log(`   Subjects: ${user.teacher.subjects.join(', ')}`);
            }
        } else {
            console.log('❌ User NOT found in database!');
            console.log('   Email searched: abderhmanozgou@arwaeduc.edu');
            console.log('\n📋 All users in database:');

            const allUsers = await prisma.user.findMany({
                select: { email: true, role: true, name: true },
            });

            allUsers.forEach(u => {
                console.log(`   - ${u.email} (${u.role}) - ${u.name}`);
            });
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkTeacher();
