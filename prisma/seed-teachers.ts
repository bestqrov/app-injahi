import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedTeachers() {
    try {
        console.log('🌱 Seeding teachers...');

        // Create sample teachers
        const teacher1 = await prisma.teacher.create({
            data: {
                name: 'Prof. Ahmed Alami',
                email: 'ahmed.alami@school.com',
                phone: '+212 6 12 34 56 78',
                subjects: ['Mathématiques', 'Physique'],
            },
        });

        const teacher2 = await prisma.teacher.create({
            data: {
                name: 'Prof. Fatima Zahra',
                email: 'fatima.zahra@school.com',
                phone: '+212 6 23 45 67 89',
                subjects: ['Français', 'Anglais'],
            },
        });

        const teacher3 = await prisma.teacher.create({
            data: {
                name: 'Prof. Mohammed Bennani',
                email: 'mohammed.bennani@school.com',
                phone: '+212 6 34 56 78 90',
                subjects: ['SVT', 'Chimie'],
            },
        });

        console.log('✅ Teachers created:');
        console.log(`   - ${teacher1.name} (ID: ${teacher1.id})`);
        console.log(`   - ${teacher2.name} (ID: ${teacher2.id})`);
        console.log(`   - ${teacher3.name} (ID: ${teacher3.id})`);

        // Create sample groups
        const group1 = await prisma.group.create({
            data: {
                name: 'Maths Lycée - Groupe A',
                subject: 'Mathématiques',
                niveau: 'LYCÉE',
                teacherId: teacher1.id,
                schedule: 'Lundi 14h-16h, Mercredi 14h-16h',
                whatsappGroup: 'https://chat.whatsapp.com/xxxxx',
                studentIds: [],
            },
        });

        const group2 = await prisma.group.create({
            data: {
                name: 'Physique Lycée - Groupe B',
                subject: 'Physique',
                niveau: 'LYCÉE',
                teacherId: teacher1.id,
                schedule: 'Mardi 10h-12h, Jeudi 10h-12h',
                studentIds: [],
            },
        });

        const group3 = await prisma.group.create({
            data: {
                name: 'Français Collège - Groupe A',
                subject: 'Français',
                niveau: 'COLLÈGE',
                teacherId: teacher2.id,
                schedule: 'Lundi 10h-12h, Vendredi 14h-16h',
                studentIds: [],
            },
        });

        console.log('✅ Groups created:');
        console.log(`   - ${group1.name}`);
        console.log(`   - ${group2.name}`);
        console.log(`   - ${group3.name}`);

        console.log('\n📋 Teacher Credentials for Testing:');
        console.log('=====================================');
        console.log('\n1. Prof. Ahmed Alami');
        console.log(`   ID: ${teacher1.id}`);
        console.log(`   Subjects: Mathématiques, Physique`);
        console.log(`   Groups: 2`);
        console.log('\n2. Prof. Fatima Zahra');
        console.log(`   ID: ${teacher2.id}`);
        console.log(`   Subjects: Français, Anglais`);
        console.log(`   Groups: 1`);
        console.log('\n3. Prof. Mohammed Bennani');
        console.log(`   ID: ${teacher3.id}`);
        console.log(`   Subjects: SVT, Chimie`);
        console.log(`   Groups: 0`);

    } catch (error) {
        console.error('❌ Error seeding teachers:', error);
    } finally {
        await prisma.$disconnect();
    }
}

seedTeachers();
