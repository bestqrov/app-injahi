import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting database seed...');

    // Create admin account
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@Enovazone Acadimeca.com' },
        update: {},
        create: {
            email: 'admin@Enovazone Acadimeca.com',
            password: hashedAdminPassword,
            name: 'Administrateur INJAHI',
            role: 'ADMIN',
        },
    });

    console.log('✅ Admin account created:', {
        email: admin.email,
        name: admin.name,
        role: admin.role,
    });

    // Create secretary account
    const hashedPassword = await bcrypt.hash('secretary123', 10);

    const secretary = await prisma.user.upsert({
        where: { email: 'secretary@Enovazone Acadimeca.com' },
        update: {},
        create: {
            email: 'secretary@Enovazone Acadimeca.com',
            password: hashedPassword,
            name: 'Secrétaire INJAHI',
            role: 'SECRETARY',
        },
    });

    console.log('✅ Secretary account created:', {
        email: secretary.email,
        name: secretary.name,
        role: secretary.role,
    });

    console.log('\n📋 Login Credentials:');
    console.log('\n🔐 ADMIN:');
    console.log('Email: admin@Enovazone Acadimeca.com');
    console.log('Password: admin123');
    console.log('\n🔐 SECRETARY:');
    console.log('Email: secretary@Enovazone Acadimeca.com');
    console.log('Password: secretary123');
    console.log('\n⚠️  Please change the passwords after first login!');

    // Create sample formations
    const formations = [
        {
            name: 'Développement Web Fullstack',
            duration: '6 mois',
            price: 3000,
            description: 'Formation complète en développement web (HTML, CSS, JS, React, Node.js)',
        },
        {
            name: 'Marketing Digital',
            duration: '3 mois',
            price: 1500,
            description: 'Maîtrisez les réseaux sociaux et la publicité en ligne',
        },
        {
            name: 'Design Graphique',
            duration: '4 mois',
            price: 2000,
            description: 'Apprenez Photoshop, Illustrator et InDesign',
        },
        {
            name: 'Comptabilité Pratique',
            duration: '3 mois',
            price: 1800,
            description: 'Formation pratique sur Sage et Excel',
        },
    ];

    console.log('\nCreating sample formations...');
    for (const formation of formations) {
        const existing = await prisma.formation.findFirst({
            where: { name: formation.name }
        });

        if (!existing) {
            await prisma.formation.create({
                data: formation
            });
            console.log(`Created formation: ${formation.name}`);
        } else {
            console.log(`Formation already exists: ${formation.name}`);
        }
    }

    console.log('\n✅ Database seed completed!');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
