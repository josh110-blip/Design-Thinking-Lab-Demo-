import { Router } from 'express';
import { getRoadmaps, getRoadmapById, toggleTopicProgress, getRoadmapAiTrends } from '../controllers/roadmapController.js';
import { requireAuth, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getRoadmaps);
router.get('/:trackId/ai-trends', optionalAuth, getRoadmapAiTrends);
router.get('/:trackId', optionalAuth, getRoadmapById);
router.put('/:trackId/toggle-topic', requireAuth, toggleTopicProgress);

export default router;
