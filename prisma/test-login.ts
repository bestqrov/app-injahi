import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function testLogin() {
    try {
        const email = 'abderhmanozgou@arwaeduc.edu';
        const password = 'teacher123';

        console.log('🔐 Testing login flow...\n');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}\n`);

        // Step 1: Find user
        console.log('Step 1: Finding user in database...');
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            console.log('❌ User NOT found!');
            return;
        }

        console.log('✅ User found:');
        console.log(`   ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Password hash: ${user.password.substring(0, 30)}...\n`);

        // Step 2: Compare password
        console.log('Step 2: Comparing password...');
        console.log(`   Input password: "${password}"`);
        console.log(`   Stored hash: ${user.password.substring(0, 30)}...`);

        const isValid = await bcrypt.compare(password, user.password);

        console.log(`   Result: ${isValid ? '✅ MATCH' : '❌ NO MATCH'}\n`);

        if (!isValid) {
            console.log('❌ Password does not match!');
            console.log('\n🔧 Attempting to fix by resetting password...\n');

            // Reset password
            const newHash = await bcrypt.hash(password, 10);
            await prisma.user.update({
                where: { id: user.id },
                data: { password: newHash },
            });

            console.log('✅ Password reset complete');
            console.log('   Try logging in again now!');
        } else {
            console.log('✅ Login should work!');
            console.log('   If still getting 401, check backend server logs');
        }

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

testLogin();
