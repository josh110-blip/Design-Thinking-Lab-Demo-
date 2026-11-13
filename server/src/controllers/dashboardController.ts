import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  User,
  StudentProfile,
  RoadmapProgress,
  LearningStreak,
  Assignment,
  AssignmentSubmission,
  ExamResult,
  Examination,
  AIEvaluation,
} from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId);
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    const profile = await StudentProfile.findOne({ userId });
    const careerTrack = profile?.careerGoal || 'Full Stack Developer';

    const roadmapProgress = await RoadmapProgress.findOne({ userId, careerTrackId: careerTrack });
    const streak = await LearningStreak.findOne({ userId });

    const todayDate = new Date().toISOString().split('T')[0];
    const todayAssignment = await Assignment.findOne({
      careerTrackId: careerTrack,
      scheduledDate: todayDate,
    }) || await Assignment.findOne({ careerTrackId: careerTrack });

    let todaySubmission = null;
    if (todayAssignment) {
      todaySubmission = await AssignmentSubmission.findOne({
        assignmentId: todayAssignment._id,
        userId,
      });
    }

    const examResults = await ExamResult.find({ userId }).populate('examId', 'title category');
    const totalExams = examResults.length;
    const avgScore =
      totalExams > 0
        ? Math.round(examResults.reduce((acc, r) => acc + r.percentage, 0) / totalExams)
        : 0;

    const upcomingExams = await Examination.find({
      isActive: true,
      $or: [{ careerTrackId: careerTrack }, { careerTrackId: 'All' }],
    }).limit(3);

    const latestAiReport = await AIEvaluation.findOne({ userId }).sort({ createdAt: -1 });

    const recentSubmissions = await AssignmentSubmission.find({ userId })
      .populate('assignmentId', 'title type totalMarks')
      .sort({ submittedAt: -1 })
      .limit(5);

    sendSuccess(res, 'Dashboard summary loaded', {
      user: {
        fullName: user.fullName,
        email: user.email,
        collegeName: user.collegeName,
        department: user.department,
        yearOfStudy: user.yearOfStudy,
        studentRegNo: user.studentRegNo,
      },
      careerGoal: careerTrack,
      onboardingCompleted: !!profile?.onboardingCompleted,
      roadmapProgress: {
        completionPercentage: roadmapProgress?.completionPercentage || 0,
        completedCount: roadmapProgress?.completedTopics.length || 0,
        inProgressCount: roadmapProgress?.inProgressTopics.length || 0,
      },
      streak: {
        currentStreak: streak?.currentStreak || 0,
        longestStreak: streak?.longestStreak || 0,
        activeDates: streak?.activeDates || [],
      },
      dailyAssignment: todayAssignment
        ? {
            id: todayAssignment._id,
            title: todayAssignment.title,
            type: todayAssignment.type,
            difficulty: todayAssignment.difficulty,
            totalMarks: todayAssignment.totalMarks,
            isCompleted: !!todaySubmission,
            scoreAwarded: todaySubmission?.score,
          }
        : null,
      stats: {
        totalExams,
        avgScore,
        passedExams: examResults.filter((r) => r.isPassed).length,
      },
      upcomingExams,
      recentSubmissions,
      aiRecommendations: latestAiReport?.suggestedActionItems || [
        'Complete today’s daily assignment to maintain your learning streak.',
        'Review the foundational topics in your career roadmap.',
        'Take a practice assessment to baseline your skills.',
      ],
    });
  } catch (error: any) {
    console.error('Error fetching dashboard summary:', error);
    sendError(res, error.message || 'Error fetching dashboard summary', 500);
  }
};
