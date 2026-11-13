import { Router } from 'express';
import {
  getModuleAssessment,
  submitModuleAssessment,
} from '../controllers/moduleAssessmentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/:moduleId', requireAuth, getModuleAssessment);
router.post('/:moduleId/submit', requireAuth, submitModuleAssessment);

export default router;
