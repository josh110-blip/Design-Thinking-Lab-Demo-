import { Router } from 'express';
import {
  getStudents,
  getAdminResults,
  getAdminProctoringFlags,
  createExam,
  createAssignment,
} from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/students', getStudents);
router.get('/results', getAdminResults);
router.get('/proctoring-flags', getAdminProctoringFlags);
router.post('/exams', createExam);
router.post('/assignments', createAssignment);

export default router;
