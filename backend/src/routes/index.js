import { Router } from 'express';
import authRoutes from './auth.routes.js';
import trackRoutes from './track.routes.js';
import commentRoutes from './comment.routes.js';
import artistRoutes from './artist.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tracks', trackRoutes);
router.use('/comments', commentRoutes);
router.use('/artist', artistRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);

export default router;
