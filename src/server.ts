import app from './app';
import { env } from './config/env';
import prisma from './config/database';
import authRouter from './auth/auth.routes';
import usersRouter from './modules/users/users.routes';
import studentsRouter from './modules/students/students.routes';
import inscriptionsRouter from './modules/inscriptions/inscriptions.routes';
import paymentsRouter from './modules/payments/payments.routes';
import attendanceRouter from './modules/attendance/attendance.routes';
import settingsRouter from './modules/settings/settings.routes';
import formationsRouter from './modules/formations/formations.routes';
import transactionsRouter from './modules/transactions/transactions.routes';
import documentsRouter from './modules/documents/documents.routes';

const startServer = async () => {
    try {
        // Test database connection
        await prisma.$connect();
        console.log('✅ Database connected successfully');

        // Middleware
        app.use('/auth', authRouter);
        app.use('/users', usersRouter);
        app.use('/students', studentsRouter);
        app.use('/inscriptions', inscriptionsRouter);
        app.use('/payments', paymentsRouter);
        app.use('/teachers', require('./modules/teachers/teachers.routes').default);
        app.use('/attendance', attendanceRouter);
        app.use('/settings', settingsRouter);
        app.use('/settings', settingsRouter);
        app.use('/formations', formationsRouter);
        app.use('/groups', require('./modules/groups/groups.routes').default);
        app.use('/transactions', transactionsRouter);
        app.use('/documents', documentsRouter);

        // Start server
        app.listen(env.PORT, () => {
            console.log(`🚀 Server is running on port ${env.PORT}`);
            console.log(`📍 Environment: ${env.NODE_ENV}`);
            console.log(`🔗 Health check: http://localhost:${env.PORT}/health`);
            console.log('\n📚 Available routes:');
            console.log('   POST   /auth/login');
            console.log('   POST   /users (ADMIN)');
            console.log('   GET    /users (ADMIN)');
            console.log('   GET    /users/:id (ADMIN)');
            console.log('   PUT    /users/:id (ADMIN)');
            console.log('   DELETE /users/:id (ADMIN)');
            console.log('   POST   /students (ADMIN, SECRETARY)');
            console.log('   GET    /students (ADMIN, SECRETARY)');
            console.log('   GET    /students/:id (ADMIN, SECRETARY)');
            console.log('   PUT    /students/:id (ADMIN, SECRETARY)');
            console.log('   DELETE /students/:id (ADMIN, SECRETARY)');
            console.log('   POST   /inscriptions (ADMIN, SECRETARY)');
            console.log('   GET    /inscriptions (ADMIN, SECRETARY)');
            console.log('   GET    /inscriptions/:id (ADMIN, SECRETARY)');
            console.log('   PUT    /inscriptions/:id (ADMIN, SECRETARY)');
            console.log('   DELETE /inscriptions/:id (ADMIN, SECRETARY)');
            console.log('   POST   /payments (ADMIN)');
            console.log('   GET    /payments (ADMIN)');
            console.log('   GET    /payments/:id (ADMIN)');
            console.log('   POST   /attendance (ADMIN)');
            console.log('   GET    /attendance/student/:id (ADMIN)');
            console.log('   GET    /settings (ADMIN)');
            console.log('   PUT    /settings (ADMIN)');
            console.log('   GET    /transactions (ADMIN)');
            console.log('   POST   /transactions (ADMIN)');
            console.log('   DELETE /transactions/:id (ADMIN)');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

startServer();
