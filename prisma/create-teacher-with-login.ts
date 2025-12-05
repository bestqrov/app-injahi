import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createSampleTeacher() {
    try {
        console.log('👨‍🏫 Creating sample teacher with login credentials...\n');

        const teacherData = {
            name: 'Abderhmane Ozgou',
            email: 'abderhmanozgou@arwaeduc.edu',
            password: 'teacher123', // Default password
            phone: '+212 6 12 34 56 78',
            subjects: ['Mathématiques', 'Physique'],
        };

        // Hash password
        const hashedPassword = await bcrypt.hash(teacherData.password, 10);

        // Create user first
        const user = await prisma.user.create({
            data: {
                email: teacherData.email,
                password: hashedPassword,
                role: 'TEACHER',
                name: teacherData.name,
                gsm: teacherData.phone,
            },
        });

        console.log('✅ User account created');
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);

        // Create teacher linked to user
        const teacher = await prisma.teacher.create({
            data: {
                userId: user.id,
                name: teacherData.name,
                email: teacherData.email,
                phone: teacherData.phone,
                subjects: teacherData.subjects,
            },
        });

        console.log('\n✅ Teacher profile created');
        console.log(`   Name: ${teacher.name}`);
        console.log(`   Subjects: ${teacher.subjects.join(', ')}`);

        // Create sample groups for this teacher
        const group1 = await prisma.group.create({
            data: {
                name: 'Maths Lycée - Groupe A',
                subject: 'Mathématiques',
                niveau: 'LYCÉE',
                teacherId: teacher.id,
                schedule: 'Lundi 14h-16h, Mercredi 14h-16h',
                studentIds: [],
            },
        });

        const group2 = await prisma.group.create({
            data: {
                name: 'Physique Lycée - Groupe B',
                subject: 'Physique',
                niveau: 'LYCÉE',
                teacherId: teacher.id,
                schedule: 'Mardi 10h-12h, Jeudi 10h-12h',
                studentIds: [],
            },
        });

        console.log('\n✅ Groups created');
        console.log(`   - ${group1.name}`);
        console.log(`   - ${group2.name}`);

        console.log('\n' + '='.repeat(60));
        console.log('🎓 TEACHER LOGIN CREDENTIALS');
        console.log('='.repeat(60));
        console.log(`Email:    ${teacherData.email}`);
        console.log(`Password: ${teacherData.password}`);
        console.log('='.repeat(60));
        console.log('\n✅ Teacher can now log in at the login page!');

    } catch (error: any) {
        if (error.code === 'P2002') {
            console.error('\n❌ Error: A teacher with this email already exists!');
            console.log('   Please use a different email or delete the existing teacher first.');
        } else {
            console.error('\n❌ Error creating teacher:', error.message);
        }
    } finally {
        await prisma.$disconnect();
    }
}

createSampleTeacher();
