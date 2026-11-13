import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { UserRoadmap, StudentProfile, Assessment } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { RoadmapArchitectAgent } from '../services/ai/RoadmapArchitectAgent.js';
import { ResourceCuratorAgent } from '../services/ai/ResourceCuratorAgent.js';
import mongoose from 'mongoose';

export const getUserRoadmap = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    let roadmap = await UserRoadmap.findOne({ userId });

    if (!roadmap) {
      // Auto-generate initial structured roadmap using RoadmapArchitectAgent
      const profile = await StudentProfile.findOne({ userId });
      const careerPath = profile?.careerGoal || 'Full Stack Developer';
      const skillLevel = profile?.skillLevel || 'Intermediate';

      roadmap = await createInitialRoadmap(new mongoose.Types.ObjectId(userId), careerPath, skillLevel);
    }

    sendSuccess(res, 'User roadmap retrieved', roadmap);
  } catch (error: any) {
    console.error('Error fetching user roadmap:', error);
    sendError(res, error.message || 'Error fetching user roadmap', 500);
  }
};

export const generateCustomRoadmap = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { careerPath, skillLevel, requestedTopics } = req.body;

    if (!userId) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const path = careerPath || 'Full Stack Developer';
    const level = skillLevel || 'Intermediate';

    // Delete any old user roadmap to recreate cleanly
    await UserRoadmap.deleteMany({ userId });

    const roadmap = await createInitialRoadmap(
      new mongoose.Types.ObjectId(userId),
      path,
      level,
      requestedTopics || []
    );

    sendSuccess(res, 'Custom roadmap generated successfully by RoadmapArchitectAgent', roadmap);
  } catch (error: any) {
    console.error('Error generating custom roadmap:', error);
    sendError(res, error.message || 'Error generating roadmap', 500);
  }
};

export const addCustomModule = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { topicTitle } = req.body;

    if (!topicTitle || !topicTitle.trim()) {
      sendError(res, 'Topic title is required', 400);
      return;
    }

    let roadmap = await UserRoadmap.findOne({ userId });
    if (!roadmap) {
      sendError(res, 'No active roadmap found for user', 404);
      return;
    }

    const nextOrderIndex = roadmap.modules.length + 1;

    // 1. Ask RoadmapArchitectAgent to generate module & assessment
    const generatedModule = await RoadmapArchitectAgent.generateSingleModule(
      roadmap.careerPath,
      roadmap.skillLevel,
      topicTitle.trim(),
      nextOrderIndex
    );

    // 2. Ask ResourceCuratorAgent to curate resources
    const curated = await ResourceCuratorAgent.execute({
      career_path: roadmap.careerPath,
      skill_level: roadmap.skillLevel,
      module_title: generatedModule.title,
      module_subtopics: generatedModule.subtopics,
    });

    const newModuleId = new mongoose.Types.ObjectId();

    // 3. Create Assessment in database
    const assessment = await Assessment.create({
      moduleId: newModuleId.toString(),
      roadmapId: roadmap._id,
      title: `${generatedModule.title} - Module Assessment`,
      durationMinutes: generatedModule.assessment.duration_minutes || 45,
      passingScore: generatedModule.assessment.passing_percentage || 70.0,
      questions: generatedModule.assessment.questions.map((q) => ({
        type: q.type || 'MCQ_SINGLE',
        prompt: q.prompt,
        options: q.options?.map((opt, i) => ({ id: String.fromCharCode(65 + i), text: opt })),
        correctAnswer: q.correct_answer ? [q.correct_answer.toString()] : ['A'],
        starterCode: q.starter_code || {},
        testCases: (q.test_cases || (q as any).testCases || []).map((tc: any) => ({
          input: (tc.input ?? '').toString(),
          expectedOutput: (tc.expected_output ?? tc.expectedOutput ?? '').toString(),
          isHidden: !!(tc.is_hidden ?? tc.isHidden),
        })),
        marks: 4,
        negativeMarks: 1.0,
      })),
    });

    // 4. Determine lock status: if previous module is COMPLETED, unlock this; otherwise LOCK
    const lastModule = roadmap.modules[roadmap.modules.length - 1];
    const initialStatus = lastModule && lastModule.status === 'COMPLETED' ? 'UNLOCKED' : 'LOCKED';

    roadmap.modules.push({
      _id: newModuleId,
      orderIndex: nextOrderIndex,
      title: generatedModule.title,
      description: generatedModule.description,
      topics: generatedModule.subtopics,
      status: initialStatus,
      assessmentId: assessment._id as any,
      resources: curated.verified_resources.map((r) => ({
        title: r.title,
        url: r.url,
        type: r.type,
        relevanceTag: 'Verified Material',
        relevanceScore: r.relevance_score,
        careerAlignmentNote: r.career_alignment_note,
        estimatedTimeMinutes: r.estimated_time_minutes,
      })),
    });

    await roadmap.save();

    sendSuccess(res, `Module '${topicTitle}' added to your roadmap by RoadmapArchitectAgent`, roadmap);
  } catch (error: any) {
    console.error('Error adding custom module:', error);
    sendError(res, error.message || 'Error adding module', 500);
  }
};

export const curateModuleResources = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { moduleId } = req.params;

    const roadmap = await UserRoadmap.findOne({ userId });
    if (!roadmap) {
      sendError(res, 'Roadmap not found', 404);
      return;
    }

    const mod = roadmap.modules.find((m) => m._id.toString() === moduleId);
    if (!mod) {
      sendError(res, 'Module not found in user roadmap', 404);
      return;
    }

    const curated = await ResourceCuratorAgent.execute({
      career_path: roadmap.careerPath,
      skill_level: roadmap.skillLevel,
      module_title: mod.title,
      module_subtopics: mod.topics,
    });

    mod.resources = curated.verified_resources.map((r) => ({
      title: r.title,
      url: r.url,
      type: r.type,
      relevanceTag: 'Verified by ResourceCuratorAgent',
      relevanceScore: r.relevance_score,
      careerAlignmentNote: r.career_alignment_note,
      estimatedTimeMinutes: r.estimated_time_minutes,
    }));

    await roadmap.save();
    sendSuccess(res, 'Resources refreshed by ResourceCuratorAgent', mod.resources);
  } catch (error: any) {
    console.error('Error curating module resources:', error);
    sendError(res, error.message || 'Error curating resources', 500);
  }
};

/**
 * Helper to build an initial roadmap using RoadmapArchitectAgent & ResourceCuratorAgent
 */
async function createInitialRoadmap(
  userId: mongoose.Types.ObjectId,
  careerPath: string,
  skillLevel: string,
  requestedTopics: string[] = []
) {
  const architectResult = await RoadmapArchitectAgent.execute({
    career_path: careerPath,
    skill_level: skillLevel,
    requested_topics: requestedTopics,
  });

  // Parallel resource curation for all modules for blazing-fast generation
  const curatedResults = await Promise.all(
    architectResult.modules.map((mod) =>
      ResourceCuratorAgent.execute({
        career_path: careerPath,
        skill_level: skillLevel,
        module_title: mod.title,
        module_subtopics: mod.subtopics,
      })
    )
  );

  const modulesData: any[] = [];

  for (let i = 0; i < architectResult.modules.length; i++) {
    const mod = architectResult.modules[i];
    const moduleId = new mongoose.Types.ObjectId();
    const curated = curatedResults[i];

    // Create Assessment in MongoDB
    const assessment = await Assessment.create({
      moduleId: moduleId.toString(),
      title: `${mod.title} - Gated Assessment`,
      durationMinutes: mod.assessment.duration_minutes || 60,
      passingScore: mod.assessment.passing_percentage || 70.0,
      questions: mod.assessment.questions.map((q) => ({
        type: q.type || 'MCQ_SINGLE',
        prompt: q.prompt,
        options: q.options?.map((opt, optIdx) => ({ id: String.fromCharCode(65 + optIdx), text: opt })),
        correctAnswer: q.correct_answer ? [q.correct_answer.toString()] : ['A'],
        starterCode: q.starter_code || {},
        testCases: (q.test_cases || (q as any).testCases || []).map((tc: any) => ({
          input: (tc.input ?? '').toString(),
          expectedOutput: (tc.expected_output ?? tc.expectedOutput ?? '').toString(),
          isHidden: !!(tc.is_hidden ?? tc.isHidden),
        })),
        marks: 4,
        negativeMarks: 1.0,
      })),
    });

    modulesData.push({
      _id: moduleId,
      orderIndex: mod.order_index,
      title: mod.title,
      description: mod.description,
      topics: mod.subtopics,
      status: i === 0 ? 'UNLOCKED' : 'LOCKED', // Module 1 initializes as UNLOCKED. Subsequent LOCKED
      assessmentId: assessment._id,
      resources: curated.verified_resources.map((r) => ({
        title: r.title,
        url: r.url,
        type: r.type,
        relevanceTag: 'Verified Material',
        relevanceScore: r.relevance_score,
        careerAlignmentNote: r.career_alignment_note,
        estimatedTimeMinutes: r.estimated_time_minutes,
      })),
    });
  }

  const userRoadmap = await UserRoadmap.create({
    userId,
    careerPath,
    skillLevel,
    title: `${careerPath} - Core Competency Roadmap`,
    modules: modulesData,
  });

  // Link roadmapId back to created assessments
  await Assessment.updateMany(
    { moduleId: { $in: modulesData.map((m) => m._id.toString()) } },
    { roadmapId: userRoadmap._id }
  );

  return userRoadmap;
}
