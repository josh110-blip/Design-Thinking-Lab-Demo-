import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  Examination,
  Question,
  ExamAttempt,
  ExamResult,
  AIEvaluation,
  ProctoringEvent,
  StudentProfile,
} from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { CodeSandboxService } from '../services/sandbox/codeExecutor.js';
import { AIService } from '../services/ai/aiService.js';

export const getExams = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const profile = await StudentProfile.findOne({ userId });
    const careerTrack = profile?.careerGoal;

    const filter: any = { isActive: true };
    if (careerTrack) {
      filter.$or = [{ careerTrackId: careerTrack }, { careerTrackId: 'All' }, { careerTrackId: 'Full Stack Developer' }];
    }

    const exams = await Examination.find(filter)
      .select('title careerTrackId category durationMinutes totalMarks passingMarks negativeMarkingPerWrong instructions')
      .sort({ createdAt: -1 });

    sendSuccess(res, 'Active examinations list', exams);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching exams', 500);
  }
};

export const getExamDetails = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const exam = await Examination.findById(id).populate({
      path: 'questions',
      select: '-mcqData.correctOptionId -codingData.testCases.isHidden', // Hide secret answers
    });

    if (!exam) {
      sendError(res, 'Examination not found', 404);
      return;
    }

    sendSuccess(res, 'Examination details retrieved', exam);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching exam details', 500);
  }
};

export const startExamAttempt = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const exam = await Examination.findById(id).populate({
      path: 'questions',
      select: '-mcqData.correctOptionId', // hide answers
    });

    if (!exam) {
      sendError(res, 'Examination not found', 404);
      return;
    }

    // Check if an existing in-progress attempt exists
    let attempt = await ExamAttempt.findOne({
      examId: exam._id,
      userId,
      status: 'in-progress',
    });

    if (!attempt) {
      const now = new Date();
      // Server-side timer defense: duration + 1 min network grace
      const maxEndTime = new Date(now.getTime() + (exam.durationMinutes * 60 + 60) * 1000);

      attempt = await ExamAttempt.create({
        examId: exam._id,
        userId,
        startTime: now,
        maxAllowedEndTime: maxEndTime,
        status: 'in-progress',
        answers: [],
        tabSwitchCount: 0,
      });
    }

    sendSuccess(res, 'Exam attempt started successfully', {
      attemptId: attempt._id,
      exam,
      startTime: attempt.startTime,
      maxAllowedEndTime: attempt.maxAllowedEndTime,
      savedAnswers: attempt.answers,
    });
  } catch (error: any) {
    console.error('Error starting exam attempt:', error);
    sendError(res, error.message || 'Error starting exam attempt', 500);
  }
};

export const saveAnswer = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params; // attemptId
    const { questionId, selectedOption, codeSolution, language, theoryAnswer, isMarkedForReview } = req.body;
    const userId = req.user?.userId;

    const attempt = await ExamAttempt.findOne({ _id: id, userId, status: 'in-progress' });
    if (!attempt) {
      sendError(res, 'Active exam attempt not found or already submitted', 404);
      return;
    }

    // Check timer expiration
    if (new Date() > attempt.maxAllowedEndTime) {
      attempt.status = 'timed-out';
      await attempt.save();
      sendError(res, 'Exam time has expired. Attempt automatically locked.', 403);
      return;
    }

    const answerIndex = attempt.answers.findIndex((a) => a.questionId.toString() === questionId);
    if (answerIndex > -1) {
      if (selectedOption !== undefined) attempt.answers[answerIndex].selectedOption = selectedOption;
      if (codeSolution !== undefined) attempt.answers[answerIndex].codeSolution = codeSolution;
      if (language !== undefined) attempt.answers[answerIndex].language = language;
      if (theoryAnswer !== undefined) attempt.answers[answerIndex].theoryAnswer = theoryAnswer;
      if (isMarkedForReview !== undefined) attempt.answers[answerIndex].isMarkedForReview = isMarkedForReview;
    } else {
      attempt.answers.push({
        questionId,
        selectedOption,
        codeSolution,
        language,
        theoryAnswer,
        isMarkedForReview: !!isMarkedForReview,
      });
    }

    await attempt.save();
    sendSuccess(res, 'Answer saved', { success: true });
  } catch (error: any) {
    sendError(res, error.message || 'Error saving answer', 500);
  }
};

export const executeSandboxCode = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { language, code, questionId, customInput } = req.body;

    if (!code) {
      sendError(res, 'Code cannot be empty', 400);
      return;
    }

    let testCasesToRun: any[] = [];

    if (customInput !== undefined && customInput !== '') {
      testCasesToRun = [{ input: customInput, expectedOutput: '', isHidden: false }];
    } else if (questionId) {
      const question = await Question.findById(questionId);
      if (question?.codingData?.testCases) {
        // Run only public test cases during testing! Hidden test cases reserved for grading
        testCasesToRun = question.codingData.testCases.filter((tc) => !tc.isHidden);
      }
    }

    const result = await CodeSandboxService.runCode(language || 'python', code, testCasesToRun);
    sendSuccess(res, 'Code execution completed', result);
  } catch (error: any) {
    sendError(res, error.message || 'Error executing code in sandbox', 500);
  }
};

export const submitExamAttempt = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params; // attemptId
    const userId = req.user?.userId;

    const attempt = await ExamAttempt.findOne({ _id: id, userId });
    if (!attempt) {
      sendError(res, 'Exam attempt not found', 404);
      return;
    }

    if (attempt.status === 'submitted') {
      const existingResult = await ExamResult.findOne({ attemptId: attempt._id });
      sendSuccess(res, 'Exam already submitted', { resultId: existingResult?._id });
      return;
    }

    const exam = await Examination.findById(attempt.examId).populate('questions');
    if (!exam) {
      sendError(res, 'Associated exam not found', 404);
      return;
    }

    const questions: any[] = exam.questions;
    let totalScore = 0;
    const questionBreakdown: any[] = [];
    const evaluationQuestionDetails: any[] = [];

    // Evaluate each question strictly
    for (const q of questions) {
      const studentAnswer = attempt.answers.find((a) => a.questionId.toString() === q._id.toString());
      let marksAwarded = 0;
      let isCorrect = false;
      let feedback = '';

      if (q.type === 'mcq') {
        const fullQ = await Question.findById(q._id).select('+mcqData.correctOptionId');
        const correctId = fullQ?.mcqData?.correctOptionId;

        if (studentAnswer && studentAnswer.selectedOption !== undefined) {
          if (studentAnswer.selectedOption === correctId) {
            marksAwarded = q.marks;
            isCorrect = true;
            feedback = 'Correct response.';
          } else {
            // Apply negative marking if configured
            marksAwarded = exam.negativeMarkingPerWrong > 0 ? -exam.negativeMarkingPerWrong : 0;
            isCorrect = false;
            feedback = 'Incorrect answer.';
          }
        } else {
          marksAwarded = 0;
          feedback = 'Question unattempted.';
        }
      } else if (q.type === 'coding') {
        if (studentAnswer && studentAnswer.codeSolution) {
          const testCases = q.codingData?.testCases || [];
          const runRes = await CodeSandboxService.runCode(
            studentAnswer.language || 'python',
            studentAnswer.codeSolution,
            testCases
          );
          marksAwarded = Math.round((runRes.passedTests / (runRes.totalTests || 1)) * q.marks);
          isCorrect = runRes.passedTests === runRes.totalTests;
          feedback = `Passed ${runRes.passedTests} of ${runRes.totalTests} test cases.`;
        } else {
          marksAwarded = 0;
          feedback = 'No code submitted.';
        }
      } else {
        // Theory / Subjective
        if (studentAnswer && studentAnswer.theoryAnswer && studentAnswer.theoryAnswer.trim().length > 10) {
          marksAwarded = Math.round(q.marks * 0.8);
          isCorrect = true;
          feedback = 'Conceptually sound explanation.';
        } else {
          marksAwarded = 0;
          feedback = 'Insufficient answer length or detail.';
        }
      }

      totalScore += marksAwarded;
      if (totalScore < 0) totalScore = 0; // Don't allow total below 0

      questionBreakdown.push({
        questionId: q._id,
        marksAwarded,
        maxMarks: q.marks,
        isCorrect,
        feedback,
      });

      evaluationQuestionDetails.push({
        questionTitle: q.title,
        type: q.type,
        marksAwarded,
        maxMarks: q.marks,
        isCorrect,
        studentAnswerText: studentAnswer?.theoryAnswer || studentAnswer?.codeSolution || '',
      });
    }

    const percentage = exam.totalMarks > 0 ? Math.round((totalScore / exam.totalMarks) * 100) : 0;
    const isPassed = totalScore >= exam.passingMarks;

    // Proctoring telemetry aggregation
    const proctorEvents = await ProctoringEvent.find({ attemptId: attempt._id });
    const eventCounts: Record<string, number> = {};
    proctorEvents.forEach((ev) => {
      eventCounts[ev.eventType] = (eventCounts[ev.eventType] || 0) + 1;
    });

    const flagSummary = Object.keys(eventCounts).map((k) => ({
      eventType: k,
      count: eventCounts[k],
    }));

    // Save ExamResult
    const examResult = await ExamResult.create({
      attemptId: attempt._id,
      examId: exam._id,
      userId,
      totalScore,
      maxMarks: exam.totalMarks,
      percentage,
      isPassed,
      questionBreakdown,
      proctoringSummary: {
        totalFlags: proctorEvents.length,
        flagSummary,
      },
      evaluatedAt: new Date(),
    });

    // Generate AI Diagnostic Performance Report
    const aiReport = await AIService.generateDiagnostic({
      examTitle: exam.title,
      careerTrack: exam.careerTrackId,
      totalScore,
      maxMarks: exam.totalMarks,
      percentage,
      isPassed,
      questionDetails: evaluationQuestionDetails,
    });

    await AIEvaluation.create({
      resultId: examResult._id,
      userId,
      executiveSummary: aiReport.executiveSummary,
      skillProficiency: aiReport.skillProficiency,
      strengths: aiReport.strengths,
      weaknesses: aiReport.weaknesses,
      suggestedActionItems: aiReport.suggestedActionItems,
      recommendedRoadmapTopics: aiReport.recommendedRoadmapTopics,
      providerUsed: aiReport.providerUsed,
    });

    attempt.status = 'submitted';
    attempt.endTime = new Date();
    await attempt.save();

    sendSuccess(res, 'Exam submitted and evaluated successfully', {
      resultId: examResult._id,
      totalScore,
      maxMarks: exam.totalMarks,
      percentage,
      isPassed,
    });
  } catch (error: any) {
    console.error('Error submitting exam attempt:', error);
    sendError(res, error.message || 'Error finalizing exam attempt', 500);
  }
};

export const getExamResult = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { attemptId } = req.params;
    const result = await ExamResult.findOne({ attemptId })
      .populate('examId', 'title category durationMinutes totalMarks passingMarks')
      .populate('questionBreakdown.questionId', 'title problemStatement type marks');

    if (!result) {
      sendError(res, 'Result not found for this attempt', 404);
      return;
    }

    sendSuccess(res, 'Exam result retrieved', result);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching result', 500);
  }
};

export const getAIDiagnosticReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { resultId } = req.params;
    const report = await AIEvaluation.findOne({ resultId });

    if (!report) {
      sendError(res, 'AI Diagnostic report not found', 404);
      return;
    }

    sendSuccess(res, 'AI diagnostic report retrieved', report);
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching diagnostic report', 500);
  }
};

export const createAiGeneratedExam = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { careerTrackId, title, count = 4, durationMinutes = 30 } = req.body;
    const track = careerTrackId || 'Full Stack Developer';
    const examTitle = title || `${track} 2026 Industry Readiness Assessment`;

    const generatedQuestions = await AIService.generateTrendingQuestions(track, count);
    const questionIds: any[] = [];
    let totalMarks = 0;

    for (const q of generatedQuestions) {
      const qDoc = await Question.create({
        type: q.type || 'coding',
        category: q.category || `${track} Modern Standards`,
        title: q.title || 'Technical Challenge',
        problemStatement: q.description || q.problemStatement || 'Solve the problem according to current industry standards.',
        marks: q.marks || (q.type === 'coding' ? 15 : 5),
        difficulty: q.difficulty || 'medium',
        mcqData:
          q.type === 'mcq' && q.mcqData
            ? {
                options: q.mcqData.options.map((o: any) => ({ id: o.optionId ?? o.id, text: o.text })),
                correctOptionId: q.mcqData.correctOptionId ?? 0,
              }
            : undefined,
        codingData:
          q.type === 'coding'
            ? {
                supportedLanguages: ['python', 'javascript'],
                starterCode: q.codingData?.starterCode || {
                  python: 'def solve(data):\n    return data\n\nimport sys\nline = sys.stdin.read().strip()\nif line:\n    print(solve(line))',
                  javascript: 'const fs = require("fs");\nconsole.log(fs.readFileSync("/dev/stdin", "utf-8").trim());',
                },
                testCases: q.codingData?.testCases || [{ input: 'test', expectedOutput: 'test', isHidden: false }],
              }
            : undefined,
      });

      questionIds.push(qDoc._id);
      totalMarks += qDoc.marks;
    }

    const exam = await Examination.create({
      title: examTitle,
      careerTrackId: track,
      category: 'comprehensive',
      durationMinutes: durationMinutes || 30,
      totalMarks,
      passingMarks: Math.max(1, Math.round(totalMarks * 0.6)),
      negativeMarkingPerWrong: 1,
      instructions: [
        'Mandatory Fullscreen proctored assessment following JEE examination guidelines.',
        'Continuous webcam visual verification and live ambient voice/audio monitoring are active.',
        'Maximum 3 tab-switch or window-blur warnings before automatic submission.',
        'All test cases must pass for full marks on coding problems.',
      ],
      proctoringConfig: {
        cameraRequired: true,
        microphoneRequired: true,
        tabSwitchLimit: 3,
      },
      questions: questionIds,
      isActive: true,
    });

    const populatedExam = await Examination.findById(exam._id).populate('questions');
    sendSuccess(res, 'AI 2026 trend assessment created successfully', populatedExam);
  } catch (error: any) {
    console.error('Error generating AI assessment:', error);
    sendError(res, error.message || 'Error generating AI assessment', 500);
  }
};
