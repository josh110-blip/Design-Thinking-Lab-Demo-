import { Router } from 'express';
import { logProctoringEvent } from '../controllers/proctoringController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/event', requireAuth, logProctoringEvent);

export default router;
