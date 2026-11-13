import { Router } from 'express';
import { getStudentProfile, updateStudentProfile } from '../controllers/studentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/profile', requireAuth, getStudentProfile);
router.put('/profile', requireAuth, updateStudentProfile);

export default router;
