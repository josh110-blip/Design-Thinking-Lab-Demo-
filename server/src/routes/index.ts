import { Router } from 'express';
import authRoutes from './authRoutes.js';
import studentRoutes from './studentRoutes.js';
import roadmapRoutes from './roadmapRoutes.js';
import assignmentRoutes from './assignmentRoutes.js';
import examRoutes from './examRoutes.js';
import proctoringRoutes from './proctoringRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import adminRoutes from './adminRoutes.js';
import userRoadmapRoutes from './userRoadmapRoutes.js';
import moduleAssessmentRoutes from './moduleAssessmentRoutes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/students', studentRoutes);
apiRouter.use('/roadmaps', roadmapRoutes);
apiRouter.use('/user-roadmaps', userRoadmapRoutes);
apiRouter.use('/module-assessments', moduleAssessmentRoutes);
apiRouter.use('/assignments', assignmentRoutes);
apiRouter.use('/exams', examRoutes);
apiRouter.use('/proctoring', proctoringRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/admin', adminRoutes);

// Health check endpoint
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CareerPath AI API',
  });
});

export default apiRouter;
