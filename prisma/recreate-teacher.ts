import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function recreateTeacher() {
    try {
        console.log('🔄 Recreating teacher with fresh credentials...\n');

        // Delete existing teacher if exists
        const existingUser = await prisma.user.findUnique({
            where: { email: 'abderhmanozgou@arwaeduc.edu' },
            include: { teacher: true },
        });

        if (existingUser) {
            console.log('🗑️  Deleting existing teacher...');
            if (existingUser.teacher) {
                await prisma.teacher.delete({ where: { id: existingUser.teacher.id } });
            }
            await prisma.user.delete({ where: { id: existingUser.id } });
            console.log('✅ Deleted old teacher\n');
        }

        // Create new teacher
        const password = 'teacher123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('👨‍🏫 Creating new teacher...');
        console.log(`   Password being hashed: "${password}"`);

        const user = await prisma.user.create({
            data: {
                email: 'abderhmanozgou@arwaeduc.edu',
                password: hashedPassword,
                role: 'TEACHER',
                name: 'Abderhmane Ozgou',
                gsm: '+212 6 12 34 56 78',
            },
        });

        console.log('✅ User created');

        const teacher = await prisma.teacher.create({
            data: {
                userId: user.id,
                name: 'Abderhmane Ozgou',
                email: 'abderhmanozgou@arwaeduc.edu',
                phone: '+212 6 12 34 56 78',
                subjects: ['Mathématiques', 'Physique'],
            },
        });

        console.log('✅ Teacher profile created\n');

        // Create groups
        await prisma.group.create({
            data: {
                name: 'Maths Lycée - Groupe A',
                subject: 'Mathématiques',
                niveau: 'LYCÉE',
                teacherId: teacher.id,
                schedule: 'Lundi 14h-16h, Mercredi 14h-16h',
                studentIds: [],
            },
        });

        await prisma.group.create({
            data: {
                name: 'Physique Lycée - Groupe B',
                subject: 'Physique',
                niveau: 'LYCÉE',
                teacherId: teacher.id,
                schedule: 'Mardi 10h-12h, Jeudi 10h-12h',
                studentIds: [],
            },
        });

        console.log('✅ Groups created\n');

        // Verify password
        const testMatch = await bcrypt.compare(password, hashedPassword);
        console.log(`🔐 Password verification test: ${testMatch ? '✅ PASS' : '❌ FAIL'}\n`);

        console.log('='.repeat(60));
        console.log('🎓 TEACHER LOGIN CREDENTIALS');
        console.log('='.repeat(60));
        console.log(`Email:    abderhmanozgou@arwaeduc.edu`);
        console.log(`Password: ${password}`);
        console.log('='.repeat(60));
        console.log('\n✅ Teacher ready to log in!');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

recreateTeacher();
