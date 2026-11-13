import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  User,
  StudentProfile,
  RoadmapProgress,
  ExamResult,
  ExamAttempt,
  ProctoringEvent,
  Examination,
  Assignment,
  Question,
} from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getStudents = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const students = await User.find({ role: 'student' }).select('-passwordHash').sort({ createdAt: -1 });

    const enriched = await Promise.all(
      students.map(async (s) => {
        const profile = await StudentProfile.findOne({ userId: s._id });
        const progress = profile?.careerGoal
          ? await RoadmapProgress.findOne({ userId: s._id, careerTrackId: profile.careerGoal })
          : null;
        const examCount = await ExamResult.countDocuments({ userId: s._id });

        return {
          ...s.toObject(),
          careerGoal: profile?.careerGoal || 'Not selected',
          skillLevel: profile?.skillLevel || 'beginner',
          completionPercentage: progress?.completionPercentage || 0,
          examsTaken: examCount,
        };
      })
    );

    sendSuccess(res, 'Students retrieved', enriched);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching students list', 500);
  }
};

export const getAdminResults = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const results = await ExamResult.find()
      .populate('userId', 'fullName email studentRegNo collegeName')
      .populate('examId', 'title category totalMarks')
      .sort({ evaluatedAt: -1 });

    sendSuccess(res, 'Exam results list', results);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching results', 500);
  }
};

export const getAdminProctoringFlags = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const events = await ProctoringEvent.find()
      .populate('userId', 'fullName email studentRegNo')
      .populate('attemptId')
      .sort({ timestamp: -1 })
      .limit(100);

    sendSuccess(res, 'Proctoring flag audit queue', events);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching proctoring flags', 500);
  }
};

export const createExam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      title,
      careerTrackId,
      category,
      durationMinutes,
      totalMarks,
      passingMarks,
      negativeMarkingPerWrong,
      instructions,
      proctoringConfig,
      questions,
    } = req.body;

    // Create questions first if provided as objects
    const questionIds: any[] = [];
    if (Array.isArray(questions)) {
      for (const q of questions) {
        if (q._id) {
          questionIds.push(q._id);
        } else {
          const createdQ = await Question.create(q);
          questionIds.push(createdQ._id);
        }
      }
    }

    const exam = await Examination.create({
      title,
      careerTrackId: careerTrackId || 'Full Stack Developer',
      category: category || 'comprehensive',
      durationMinutes: durationMinutes || 45,
      totalMarks: totalMarks || 50,
      passingMarks: passingMarks || 25,
      negativeMarkingPerWrong: negativeMarkingPerWrong || 0,
      instructions: instructions || ['Answer all questions.', 'Camera and microphone must be enabled.'],
      proctoringConfig: proctoringConfig || {
        cameraRequired: true,
        microphoneRequired: true,
        tabSwitchLimit: 3,
      },
      questions: questionIds,
      isActive: true,
    });

    sendSuccess(res, 'Examination created successfully', exam, 201);
  } catch (error: any) {
    sendError(res, error.message || 'Error creating exam', 500);
  }
};

export const createAssignment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      careerTrackId,
      relatedTopicId,
      title,
      description,
      type,
      difficulty,
      estimatedMinutes,
      totalMarks,
      content,
      scheduledDate,
    } = req.body;

    const assignment = await Assignment.create({
      careerTrackId,
      relatedTopicId,
      title,
      description,
      type,
      difficulty: difficulty || 'easy',
      estimatedMinutes: estimatedMinutes || 20,
      totalMarks: totalMarks || 10,
      content,
      scheduledDate: scheduledDate || new Date().toISOString().split('T')[0],
    });

    sendSuccess(res, 'Assignment created successfully', assignment, 201);
  } catch (error: any) {
    sendError(res, error.message || 'Error creating assignment', 500);
  }
};
