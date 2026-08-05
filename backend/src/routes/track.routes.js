import { Router } from 'express';
import * as trackController from '../controllers/track.controller.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware.js';
import { requireRole, requireOwnerOrAdmin } from '../middleware/rbac.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createTrackSchema,
  updateTrackSchema,
  listTracksQuerySchema,
  idParamSchema,
  voteSchema,
} from '../validators/track.validator.js';
import { createCommentSchema } from '../validators/comment.validator.js';
import { TrackModel } from '../models/track.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { uploadTrack } from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', optionalAuthenticate, validate({ query: listTracksQuerySchema }), trackController.listTracks);
router.get('/:id', optionalAuthenticate, validate({ params: idParamSchema }), trackController.getTrack);

router.post(
  '/',
  authenticate,
  requireRole('ARTIST'),
  uploadTrack,
  (req, res, next) => {
    if (req.file && req.body && typeof req.body === 'object') {
      req.body = Object.fromEntries(Object.entries(req.body).filter(([, value]) => value !== undefined));
    }
    next();
  },
  trackController.createTrack
);

router.patch(
  '/:id',
  authenticate,
  validate({ params: idParamSchema, body: updateTrackSchema }),
  asyncHandler(async (req, res, next) => {
    const track = await TrackModel.findById(req.params.id);
    if (!track) throw AppError.notFound('Track not found.');
    req.trackOwnerId = track.artistId;
    next();
  }),
  requireOwnerOrAdmin((req) => req.trackOwnerId),
  trackController.updateTrack
);

router.delete(
  '/:id',
  authenticate,
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res, next) => {
    const track = await TrackModel.findById(req.params.id);
    if (!track) throw AppError.notFound('Track not found.');
    req.trackOwnerId = track.artistId;
    next();
  }),
  requireOwnerOrAdmin((req) => req.trackOwnerId),
  trackController.deleteTrack
);

router.post('/:id/play', validate({ params: idParamSchema }), trackController.registerPlay);

router.post(
  '/:id/vote',
  authenticate,
  requireRole('USER', 'ARTIST', 'ADMIN'),
  validate({ params: idParamSchema, body: voteSchema }),
  trackController.voteTrack
);

router.get('/:id/comments', validate({ params: idParamSchema }), trackController.listComments);

router.post(
  '/:id/comments',
  authenticate,
  validate({ params: idParamSchema, body: createCommentSchema }),
  trackController.addComment
);

export default router;