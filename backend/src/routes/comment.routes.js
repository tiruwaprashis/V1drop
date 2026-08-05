import { Router } from 'express';
import * as trackController from '../controllers/track.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/track.validator.js';

const router = Router();

router.post('/:id/boost', authenticate, validate({ params: idParamSchema }), trackController.boostComment);

export default router;