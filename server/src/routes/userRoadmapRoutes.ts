import { Router } from 'express';
import {
  getUserRoadmap,
  generateCustomRoadmap,
  addCustomModule,
  curateModuleResources,
} from '../controllers/userRoadmapController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getUserRoadmap);
router.post('/generate', requireAuth, generateCustomRoadmap);
router.post('/add-module', requireAuth, addCustomModule);
router.post('/modules/:moduleId/curate-resources', requireAuth, curateModuleResources);

export default router;
