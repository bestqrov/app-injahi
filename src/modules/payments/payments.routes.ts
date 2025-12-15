import { Router } from 'express';
import { create, getAll, getById } from './payments.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { roleMiddleware } from '../../middlewares/role.middleware';

const router = Router();

// All routes require authentication and ADMIN role
router.use(authMiddleware);
router.use(roleMiddleware('ADMIN'));

router.post('/', create);
router.get('/', getAll);
router.get('/:id', getById);

export default router;
