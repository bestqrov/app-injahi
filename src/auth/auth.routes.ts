import { Router } from 'express';
import { login, registerAdmin, getMe } from './auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/login', login);
router.get('/me', authMiddleware, getMe);
router.post('/register-admin', registerAdmin);

export default router;
