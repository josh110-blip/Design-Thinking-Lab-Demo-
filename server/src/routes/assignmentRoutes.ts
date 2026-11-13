import { Router } from 'express';
import {
  getDailyAssignment,
  assignAiDailyChallenge,
  submitAssignment,
  getAssignmentHistory,
  getStreak,
} from '../controllers/assignmentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/daily', requireAuth, getDailyAssignment);
router.post('/daily/assign-ai', requireAuth, assignAiDailyChallenge);
router.post('/:id/submit', requireAuth, submitAssignment);
router.get('/history', requireAuth, getAssignmentHistory);
router.get('/streak', requireAuth, getStreak);

export default router;
