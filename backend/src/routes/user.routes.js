import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';

const router = Router();

router.use(authenticate, requireRole('USER'));

router.get('/wallet', userController.getWallet);
router.get('/profile', userController.getProfile);

export default router;