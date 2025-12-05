import { PrismaClient } from '@prisma/client';
import { createStudent } from '../src/modules/students/students.service';

const prisma = new PrismaClient();

async function testPaymentCreation() {
    console.log('🧪 Testing Payment Creation...');

    const testStudent = {
        name: 'Test',
        surname: 'Student',
        inscriptionFee: 200, // Registration fee
        amountPaid: 200,     // Amount paid
        schoolLevel: 'LYCEE',
        subjects: { maths: true }
    };

    try {
        console.log('Creating student with fee:', testStudent);
        const student = await createStudent(testStudent);
        console.log('✅ Student created:', student.id);

        // Check Inscription
        const inscription = await prisma.inscription.findFirst({
            where: { studentId: student.id }
        });
        console.log('Inscription:', inscription ? `✅ Found (${inscription.amount})` : '❌ Not Found');

        // Check Payment
        const payment = await prisma.payment.findFirst({
            where: { studentId: student.id }
        });
        console.log('Payment:', payment ? `✅ Found (${payment.amount})` : '❌ Not Found');

        if (payment) {
            console.log('Payment Date:', payment.date);
        }

        // Cleanup
        await prisma.payment.deleteMany({ where: { studentId: student.id } });
        await prisma.inscription.deleteMany({ where: { studentId: student.id } });
        await prisma.student.delete({ where: { id: student.id } });
        console.log('🧹 Cleanup done');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

testPaymentCreation();
