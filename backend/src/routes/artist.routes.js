import { Router } from 'express';
import * as artistController from '../controllers/artist.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';

const router = Router();

router.use(authenticate, requireRole('ARTIST'));

router.get('/tracks', artistController.getMyTracks);
router.get('/wallet', artistController.getWallet);

export default router;