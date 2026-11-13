import { Router } from 'express';
import {
  getExams,
  getExamDetails,
  startExamAttempt,
  saveAnswer,
  executeSandboxCode,
  submitExamAttempt,
  getExamResult,
  getAIDiagnosticReport,
  createAiGeneratedExam,
} from '../controllers/examController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getExams);
router.post('/generate-ai', requireAuth, createAiGeneratedExam);
router.get('/:id', requireAuth, getExamDetails);
router.post('/:id/start', requireAuth, startExamAttempt);
router.post('/:id/save-answer', requireAuth, saveAnswer);
router.post('/execute-code', requireAuth, executeSandboxCode);
router.post('/:id/submit', requireAuth, submitExamAttempt);
router.get('/results/:attemptId', requireAuth, getExamResult);
router.get('/ai-diagnostic/:resultId', requireAuth, getAIDiagnosticReport);

export default router;
