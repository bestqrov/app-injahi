import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { sendError } from '../utils/response';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: string;
    };
}

export const authMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void => {
    // DEV MODE: Bypass authentication and inject mock admin user
    req.user = {
        id: 'mock-admin-id',
        email: 'admin@school.com',
        role: 'ADMIN'
    };
    next();
    return;

    /* ORIGINAL CODE - COMMENTED OUT FOR DEV MODE
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            sendError(res, 'No token provided', 'Authentication required', 401);
            return;
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        const decoded = verifyToken(token);
        req.user = decoded;

        next();
    } catch (error) {
        sendError(res, 'Invalid token', 'Authentication failed', 401);
    }
    */
};
