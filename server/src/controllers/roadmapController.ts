import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { CareerRoadmap, RoadmapProgress } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { AIService } from '../services/ai/aiService.js';

export const getRoadmaps = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const roadmaps = await CareerRoadmap.find().select('careerTrackId title description estimatedWeeks');
    sendSuccess(res, 'Roadmaps list fetched', roadmaps);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching roadmaps', 500);
  }
};

export const getRoadmapById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { trackId } = req.params;
    const userId = req.user?.userId;

    const roadmap = await CareerRoadmap.findOne({ careerTrackId: trackId });
    if (!roadmap) {
      sendError(res, `Roadmap for track '${trackId}' not found`, 404);
      return;
    }

    let progress = null;
    if (userId) {
      progress = await RoadmapProgress.findOne({ userId, careerTrackId: trackId });
      if (!progress) {
        progress = await RoadmapProgress.create({
          userId,
          careerTrackId: trackId,
          completedTopics: [],
          inProgressTopics: [],
          completionPercentage: 0,
        });
      }
    }

    sendSuccess(res, 'Roadmap details retrieved', {
      roadmap,
      progress: progress || {
        completedTopics: [],
        inProgressTopics: [],
        completionPercentage: 0,
      },
    });
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching roadmap details', 500);
  }
};

export const toggleTopicProgress = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { trackId } = req.params;
    const { topicId, status } = req.body; // status: 'completed' | 'in-progress' | 'pending'
    const userId = req.user?.userId;

    if (!userId) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const roadmap = await CareerRoadmap.findOne({ careerTrackId: trackId });
    if (!roadmap) {
      sendError(res, 'Roadmap not found', 404);
      return;
    }

    let progress = await RoadmapProgress.findOne({ userId, careerTrackId: trackId });
    if (!progress) {
      progress = new RoadmapProgress({
        userId,
        careerTrackId: trackId,
        completedTopics: [],
        inProgressTopics: [],
        completionPercentage: 0,
      });
    }

    let totalTopicsCount = 0;
    roadmap.stages.forEach((stage) => {
      totalTopicsCount += stage.topics.length;
    });

    const completedSet = new Set(progress.completedTopics);
    const inProgressSet = new Set(progress.inProgressTopics);

    if (status === 'completed') {
      completedSet.add(topicId);
      inProgressSet.delete(topicId);
    } else if (status === 'in-progress') {
      inProgressSet.add(topicId);
      completedSet.delete(topicId);
    } else {
      // Pending
      completedSet.delete(topicId);
      inProgressSet.delete(topicId);
    }

    progress.completedTopics = Array.from(completedSet);
    progress.inProgressTopics = Array.from(inProgressSet);
    progress.completionPercentage =
      totalTopicsCount > 0 ? Math.round((progress.completedTopics.length / totalTopicsCount) * 100) : 0;
    progress.lastActivityAt = new Date();

    await progress.save();

    sendSuccess(res, 'Topic progress updated successfully', progress);
  } catch (error: any) {
    sendError(res, error.message || 'Error updating topic progress', 500);
  }
};

export const getRoadmapAiTrends = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { trackId } = req.params;
    const insights = await AIService.generateRoadmapTrendInsights(trackId);
    sendSuccess(res, '2026 AI Roadmap Trend Insights retrieved', insights);
  } catch (error: any) {
    console.error('Error fetching roadmap AI trends:', error);
    sendError(res, error.message || 'Error fetching roadmap AI trends', 500);
  }
};
