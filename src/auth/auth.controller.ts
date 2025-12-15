import { Request, Response } from 'express';
import { loginUser } from './auth.service';
import { sendSuccess, sendError } from '../utils/response';
import { createUser } from '../modules/users/users.service';

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            sendError(res, 'Email and password are required', 'Validation error', 400);
            return;
        }

        const result = await loginUser({ email, password });

        sendSuccess(res, result, 'Login successful', 200);
    } catch (error: any) {
        sendError(res, error.message, 'Login failed', 401);
    }
};

export const registerAdmin = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, name } = req.body;

        // Validate input
        if (!email || !password || !name) {
            sendError(res, 'Email, password, and name are required', 'Validation error', 400);
            return;
        }

        // Check if any admin already exists
        const prisma = (await import('../config/database')).default;
        const existingAdmin = await prisma.user.findFirst({
            where: { role: 'ADMIN' },
        });

        if (existingAdmin) {
            sendError(res, 'Admin account already exists', 'Registration not allowed', 403);
            return;
        }

        // Create admin user
        const user = await createUser({
            email,
            password,
            name,
            role: 'ADMIN',
        });

        sendSuccess(res, user, 'Admin account created successfully', 201);
    } catch (error: any) {
        sendError(res, error.message, 'Registration failed', 400);
    }
};
