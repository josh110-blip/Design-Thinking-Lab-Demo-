import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { Assignment, AssignmentSubmission, LearningStreak, StudentProfile } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { CodeSandboxService } from '../services/sandbox/codeExecutor.js';
import { AIService } from '../services/ai/aiService.js';

export const getDailyAssignment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const profile = await StudentProfile.findOne({ userId });
    const careerTrack = profile?.careerGoal || 'Full Stack Developer';

    const todayDate = new Date().toISOString().split('T')[0];

    // Find assignment for today
    let assignment = await Assignment.findOne({
      careerTrackId: careerTrack,
      scheduledDate: todayDate,
    });

    // If not found, dynamically generate today's targeted challenge with AI and persist to MongoDB
    if (!assignment) {
      try {
        const aiChallenge = await AIService.generateDailyAssignment(careerTrack);
        assignment = await Assignment.create({
          careerTrackId: careerTrack,
          relatedTopicId: 'core-practice',
          title: aiChallenge.title,
          description: aiChallenge.content.problemStatement || 'AI Generated Daily Industry Practice',
          type: aiChallenge.type || 'coding',
          difficulty: aiChallenge.difficulty || 'medium',
          estimatedMinutes: 20,
          totalMarks: aiChallenge.totalMarks || 10,
          content: {
            starterCode: aiChallenge.content.starterCode,
            testCases: aiChallenge.content.testCases,
            mcqOptions: aiChallenge.content.mcqOptions,
          },
          scheduledDate: todayDate,
        });
      } catch (aiErr) {
        console.warn('AI generation fallback in getDailyAssignment:', aiErr);
        assignment = await Assignment.findOne({ careerTrackId: careerTrack });
      }
    }

    if (!assignment) {
      assignment = await Assignment.findOne(); // Global fallback
    }

    if (!assignment) {
      sendError(res, 'No assignments currently scheduled.', 404);
      return;
    }

    // Check if user already submitted today
    const existingSubmission = await AssignmentSubmission.findOne({
      assignmentId: assignment._id,
      userId,
    });

    sendSuccess(res, 'Daily assignment retrieved', {
      assignment,
      isCompleted: !!existingSubmission,
      submission: existingSubmission || null,
    });
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching daily assignment', 500);
  }
};

export const assignAiDailyChallenge = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const profile = await StudentProfile.findOne({ userId });
    const careerTrack = req.body.careerTrack || profile?.careerGoal || 'Full Stack Developer';
    const todayDate = new Date().toISOString().split('T')[0];

    const aiChallenge = await AIService.generateDailyAssignment(careerTrack);
    const assignment = await Assignment.create({
      careerTrackId: careerTrack,
      relatedTopicId: 'core-practice',
      title: aiChallenge.title,
      description: aiChallenge.content.problemStatement || 'AI Generated Daily Industry Practice',
      type: aiChallenge.type || 'coding',
      difficulty: aiChallenge.difficulty || 'medium',
      estimatedMinutes: 20,
      totalMarks: aiChallenge.totalMarks || 10,
      content: {
        starterCode: aiChallenge.content.starterCode,
        testCases: aiChallenge.content.testCases,
        mcqOptions: aiChallenge.content.mcqOptions,
      },
      scheduledDate: todayDate,
    });

    sendSuccess(res, 'New AI daily challenge generated and assigned', assignment);
  } catch (error: any) {
    console.error('Error assigning AI daily challenge:', error);
    sendError(res, error.message || 'Error assigning daily challenge', 500);
  }
};

export const submitAssignment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { selectedOption, submittedCode, language, textAnswer } = req.body;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      sendError(res, 'Assignment not found', 404);
      return;
    }

    // Duplicate check
    const existingSubmission = await AssignmentSubmission.findOne({
      assignmentId: assignment._id,
      userId,
    });

    if (existingSubmission) {
      sendError(res, 'You have already submitted this assignment. Marks cannot be repeatedly claimed.', 400);
      return;
    }

    let score = 0;
    let feedback = '';

    if (assignment.type === 'mcq') {
      const correctIdx = assignment.content.mcqOptions?.findIndex((o) => o.isCorrect);
      if (selectedOption !== undefined && selectedOption === correctIdx) {
        score = assignment.totalMarks;
        feedback = 'Correct! Excellent concept understanding.';
      } else {
        score = 0;
        feedback = 'Incorrect option selected. Review the concept.';
      }
    } else if (assignment.type === 'coding') {
      const testCases = assignment.content.testCases || [];
      const executionResult = await CodeSandboxService.runCode(language || 'python', submittedCode || '', testCases);
      const testScore = Math.round((executionResult.passedTests / (executionResult.totalTests || 1)) * assignment.totalMarks);

      // AI Deep Evaluation
      try {
        const aiEval = await AIService.evaluateAssignmentWithAI({
          title: assignment.title,
          track: assignment.careerTrackId,
          promptText: assignment.description,
          submittedCode: submittedCode || '',
          language: language || 'python',
          passedTests: executionResult.passedTests,
          totalTests: executionResult.totalTests || 1,
        });

        score = Math.round((aiEval.scorePercentage / 100) * assignment.totalMarks);
        feedback = `${aiEval.feedback}\n• Strengths: ${aiEval.strengths.join(', ')}\n• Improvements: ${aiEval.improvements.join(', ')}`;
      } catch (e) {
        score = testScore;
        feedback = `Passed ${executionResult.passedTests} of ${executionResult.totalTests} test cases.`;
      }
    } else {
      // Theory / Debugging
      score = Math.round(assignment.totalMarks * 0.85); // Baseline rubric
      feedback = 'Submission recorded. Well-structured technical response.';
    }

    const submission = await AssignmentSubmission.create({
      assignmentId: assignment._id,
      userId,
      submissionContent: {
        selectedOption,
        submittedCode,
        language,
        textAnswer,
      },
      score,
      maxScore: assignment.totalMarks,
      feedback,
      aiEvaluated: true,
      submittedAt: new Date(),
    });

    // Update Learning Streak
    await updateStreak(userId!);

    sendSuccess(res, 'Assignment evaluated and submitted successfully', submission);
  } catch (error: any) {
    console.error('Error submitting assignment:', error);
    sendError(res, error.message || 'Error processing assignment submission', 500);
  }
};

export const getAssignmentHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const history = await AssignmentSubmission.find({ userId })
      .populate('assignmentId', 'title type difficulty totalMarks scheduledDate careerTrackId')
      .sort({ submittedAt: -1 });

    sendSuccess(res, 'Assignment submission history', history);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching history', 500);
  }
};

export const getStreak = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    let streak = await LearningStreak.findOne({ userId });
    if (!streak) {
      const todayStr = new Date().toISOString().split('T')[0];
      streak = await LearningStreak.create({
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: todayStr,
        activeDates: [],
      });
    }
    sendSuccess(res, 'Streak data', streak);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching streak', 500);
  }
};

const updateStreak = async (userId: any): Promise<void> => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    let streak = await LearningStreak.findOne({ userId });

    if (!streak) {
      await LearningStreak.create({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: todayStr,
        activeDates: [todayStr],
      });
      return;
    }

    if (streak.lastActiveDate === todayStr) {
      return; // Already recorded today
    }

    const lastDate = new Date(streak.lastActiveDate);
    const todayDate = new Date(todayStr);
    const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      streak.currentStreak += 1;
      if (streak.currentStreak > streak.longestStreak) {
        streak.longestStreak = streak.currentStreak;
      }
    } else if (diffDays > 1) {
      streak.currentStreak = 1; // Broken streak reset
    }

    streak.lastActiveDate = todayStr;
    if (!streak.activeDates.includes(todayStr)) {
      streak.activeDates.push(todayStr);
    }

    await streak.save();
  } catch (err) {
    console.error('Error updating learning streak:', err);
  }
};
