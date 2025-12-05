import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkTeacherGroups() {
    const email = 'abderhmanozgou@arwaeduc.edu';

    console.log(`Checking data for user: ${email}`);

    const user = await prisma.user.findUnique({
        where: { email },
        include: { teacher: true }
    });

    if (!user) {
        console.log('❌ User not found');
        return;
    }

    console.log('✅ User found:', user.id, user.name);

    if (!user.teacher) {
        console.log('❌ No Teacher profile linked to this user');
        return;
    }

    console.log('✅ Teacher profile found:', user.teacher.id);

    const groups = await prisma.group.findMany({
        where: { teacherId: user.teacher.id }
    });

    console.log(`Found ${groups.length} groups for this teacher:`);
    groups.forEach(g => console.log(`- ${g.name} (${g.subject})`));
}

checkTeacherGroups()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
