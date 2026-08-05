import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema, listTracksQuerySchema } from '../validators/track.validator.js';
import { verifySchema, moderateTrackSchema, adjustPointsSchema, userListQuerySchema } from '../validators/admin.validator.js';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/users', validate({ query: userListQuerySchema }), adminController.listUsers);
router.patch('/users/:id/verify', validate({ params: idParamSchema, body: verifySchema }), adminController.verifyArtist);
router.patch('/users/:id/points', validate({ params: idParamSchema, body: adjustPointsSchema }), adminController.adjustPoints);

router.get('/tracks', validate({ query: listTracksQuerySchema }), adminController.listAllTracks);
router.patch('/tracks/:id/status', validate({ params: idParamSchema, body: moderateTrackSchema }), adminController.moderateTrack);

router.get('/analytics', adminController.getAnalyticsOverview);
router.get('/reports', adminController.listReports);
router.get('/ledger', adminController.listRecentLedger);

export default router;