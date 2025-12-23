import express, { Application } from 'express';
import cors from 'cors';
import { errorMiddleware } from './middlewares/error.middleware';
import { env } from './config/env';

// Import routes
import authRoutes from './auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import studentsRoutes from './modules/students/students.routes';
import inscriptionsRoutes from './modules/inscriptions/inscriptions.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import settingsRoutes from './modules/settings/settings.routes';
import formationsRoutes from './modules/formations/formations.routes';
import documentsRoutes from './modules/documents/documents.routes';
import pricingRoutes from './modules/pricing/pricing.routes';
import groupsRoutes from './modules/groups/groups.routes';
import teachersRoutes from './modules/teachers/teachers.routes';
import transactionsRoutes from './modules/transactions/transactions.routes';

const app: Application = express();

// Middleware
app.use(cors());
// Increase limit for base64 photo uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Root route - API information or Redirect
app.get('/', (req, res) => {
    // If request accepts HTML, it's likely a browser, so redirect to frontend
    if (req.accepts('html')) {
        return res.redirect(env.FRONTEND_URL || '/');
    }

    res.json({
        success: true,
        message: 'ArwaEduc School Management API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            auth: '/auth/*',
            users: '/users/*',
            students: '/students/*',
            teachers: '/teachers/*',
            inscriptions: '/inscriptions/*',
            payments: '/payments/*',
            attendance: '/attendance/*',
            settings: '/settings/*',
            formations: '/formations/*',
            groups: '/groups/*',
            transactions: '/transactions/*',
            documents: '/documents/*',
            pricing: '/pricing/*'
        },
        documentation: 'See README.md for full API documentation'
    });
});

// Health check route
app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/students', studentsRoutes);
app.use('/inscriptions', inscriptionsRoutes);
app.use('/payments', paymentsRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/settings', settingsRoutes);
app.use('/formations', formationsRoutes);
app.use('/documents', documentsRoutes);
app.use('/pricing', pricingRoutes);
app.use('/groups', groupsRoutes);
app.use('/teachers', teachersRoutes);
app.use('/transactions', transactionsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        message: `Cannot ${req.method} ${req.path}`,
    });
});

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
