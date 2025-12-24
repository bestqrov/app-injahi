import express, { Application } from 'express';
import cors from 'cors';
import { errorMiddleware } from './middlewares/error.middleware';
import { env } from './config/env';
import { createProxyMiddleware } from 'http-proxy-middleware';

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


// Health check route
app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// API Routes
const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', usersRoutes);
apiRouter.use('/students', studentsRoutes);
apiRouter.use('/inscriptions', inscriptionsRoutes);
apiRouter.use('/payments', paymentsRoutes);
apiRouter.use('/attendance', attendanceRoutes);
apiRouter.use('/settings', settingsRoutes);
apiRouter.use('/formations', formationsRoutes);
apiRouter.use('/documents', documentsRoutes);
apiRouter.use('/pricing', pricingRoutes);
apiRouter.use('/groups', groupsRoutes);
apiRouter.use('/teachers', teachersRoutes);
apiRouter.use('/transactions', transactionsRoutes);

// Mount routes at both root and /api for compatibility
app.use('/', apiRouter);
app.use('/api', apiRouter);

// Proxy all other requests to the Frontend server (unified entry point)
app.use('/', createProxyMiddleware({
    target: env.PROXY_TARGET,
    changeOrigin: true,
    pathFilter: (pathname: string) => {
        // Only proxy if it's NOT a backend route
        const backendPaths = [
            '/api', '/auth', '/users', '/students', '/teachers',
            '/inscriptions', '/payments', '/attendance', '/settings',
            '/formations', '/groups', '/transactions', '/documents',
            '/pricing', '/health'
        ];
        return !backendPaths.some(p => pathname.startsWith(p));
    },
    on: {
        error: (err: Error, _req: any, res: any) => {
            console.error(`🚩 Proxy Error to ${env.PROXY_TARGET}:`, err.message);
            if (!res.headersSent) {
                res.status(502).json({
                    success: false,
                    message: 'Frontend server is not responding. Please ensure the frontend is running (npm run start:prod).',
                    error: err.message,
                    target: env.PROXY_TARGET
                });
            }
        }
    }
}));

// 404 handler (fallthrough for anything not handled by proxy)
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
