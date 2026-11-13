import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { StudentProfile, User, RoadmapProgress, CareerRoadmap } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getStudentProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const profile = await StudentProfile.findOne({ userId }).populate('userId', '-passwordHash');
    if (!profile) {
      sendError(res, 'Student profile not found. Please complete onboarding.', 404);
      return;
    }

    sendSuccess(res, 'Profile retrieved', profile);
  } catch (error: any) {
    sendError(res, error.message || 'Error retrieving profile', 500);
  }
};

export const updateStudentProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const {
      careerGoal,
      technicalInterests,
      knownLanguages,
      skillLevel,
      dailyAvailabilityHours,
      shortTermObjective,
    } = req.body;

    if (!careerGoal) {
      sendError(res, 'Career goal selection is required', 400);
      return;
    }

    let profile = await StudentProfile.findOne({ userId });

    if (profile) {
      profile.careerGoal = careerGoal;
      if (technicalInterests) profile.technicalInterests = technicalInterests;
      if (knownLanguages) profile.knownLanguages = knownLanguages;
      if (skillLevel) profile.skillLevel = skillLevel;
      if (dailyAvailabilityHours) profile.dailyAvailabilityHours = Number(dailyAvailabilityHours);
      if (shortTermObjective) profile.shortTermObjective = shortTermObjective;
      profile.onboardingCompleted = true;
      await profile.save();
    } else {
      profile = await StudentProfile.create({
        userId,
        careerGoal,
        technicalInterests: technicalInterests || [],
        knownLanguages: knownLanguages || [],
        skillLevel: skillLevel || 'beginner',
        dailyAvailabilityHours: Number(dailyAvailabilityHours) || 2,
        shortTermObjective: shortTermObjective || '',
        onboardingCompleted: true,
      });
    }

    // Ensure RoadmapProgress document exists for this career track
    let progress = await RoadmapProgress.findOne({ userId, careerTrackId: careerGoal });
    if (!progress) {
      await RoadmapProgress.create({
        userId,
        careerTrackId: careerGoal,
        completedTopics: [],
        inProgressTopics: [],
        completionPercentage: 0,
      });
    }

    sendSuccess(res, 'Student profile and career track configured successfully', profile);
  } catch (error: any) {
    console.error('Error updating profile:', error);
    sendError(res, error.message || 'Error updating profile', 500);
  }
};
