import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { UserRoadmap, Assessment, Attempt } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { CodeSandboxService } from '../services/sandbox/codeExecutor.js';

export const getModuleAssessment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { moduleId } = req.params;

    if (!userId) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const roadmap = await UserRoadmap.findOne({ userId });
    if (!roadmap) {
      sendError(res, 'User roadmap not found', 404);
      return;
    }

    const targetModule = roadmap.modules.find((m) => m._id.toString() === moduleId);
    if (!targetModule) {
      sendError(res, 'Module not found in your roadmap', 404);
      return;
    }

    // Gated Protection: Locked modules cannot be attempted!
    if (targetModule.status === 'LOCKED') {
      sendError(
        res,
        `Module '${targetModule.title}' is LOCKED. You must pass the assessment of the previous module with at least 70% to unlock it.`,
        403
      );
      return;
    }

    // If unlocked, update to IN_PROGRESS
    if (targetModule.status === 'UNLOCKED') {
      targetModule.status = 'IN_PROGRESS';
      await roadmap.save();
    }

    const assessment = await Assessment.findOne({ moduleId });
    if (!assessment) {
      sendError(res, 'No assessment configured for this module', 404);
      return;
    }

    // Mask secret correct answers and hidden test cases during exam attempt
    const safeQuestions = assessment.questions.map((q) => ({
      _id: q._id,
      type: q.type,
      prompt: q.prompt,
      options: q.options,
      starterCode: q.starterCode,
      testCases: q.testCases?.filter((tc) => !tc.isHidden),
      marks: q.marks,
      negativeMarks: q.negativeMarks,
    }));

    sendSuccess(res, 'Assessment retrieved for proctored examination', {
      assessmentId: assessment._id,
      moduleId,
      title: assessment.title,
      durationMinutes: assessment.durationMinutes,
      passingScore: assessment.passingScore,
      questions: safeQuestions,
      moduleTitle: targetModule.title,
      careerPath: roadmap.careerPath,
    });
  } catch (error: any) {
    console.error('Error fetching module assessment:', error);
    sendError(res, error.message || 'Error fetching assessment', 500);
  }
};

export const submitModuleAssessment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { moduleId } = req.params;
    const { answers, tabSwitches = 0 } = req.body; // answers: [{ questionId, selectedOptions, codeSolution, language }]

    if (!userId) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const roadmap = await UserRoadmap.findOne({ userId });
    if (!roadmap) {
      sendError(res, 'Roadmap not found', 404);
      return;
    }

    const currentModuleIndex = roadmap.modules.findIndex((m) => m._id.toString() === moduleId);
    if (currentModuleIndex === -1) {
      sendError(res, 'Module not found', 404);
      return;
    }

    const currentModule = roadmap.modules[currentModuleIndex];
    const assessment = await Assessment.findOne({ moduleId });
    if (!assessment) {
      sendError(res, 'Assessment not found', 404);
      return;
    }

    let totalMarksAwarded = 0;
    let maxPossibleMarks = 0;
    const evaluatedAnswers: any[] = [];

    // Evaluate each question using JEE scoring & Sandbox execution
    for (const q of assessment.questions) {
      maxPossibleMarks += q.marks;
      const qIdStr = q._id?.toString();
      const studentAns = answers?.find((a: any) => a.questionId === qIdStr);

      let marksAwarded = 0;
      let isCorrect = false;
      let feedback = '';

      if (q.type === 'MCQ_SINGLE' || q.type === 'MCQ_MULTI') {
        const studentSelected = studentAns?.selectedOptions || [];
        const correctAnswers = q.correctAnswer || [];

        if (studentSelected.length === 0) {
          marksAwarded = 0;
          feedback = 'Unattempted.';
        } else {
          // Check if selection matches correct answers exactly
          const sortedStudent = [...studentSelected].sort().join(',');
          const sortedCorrect = [...correctAnswers].sort().join(',');

          if (sortedStudent === sortedCorrect) {
            marksAwarded = q.marks;
            isCorrect = true;
            feedback = `Correct response (+${q.marks} marks).`;
          } else {
            marksAwarded = -q.negativeMarks; // JEE negative marking penalty
            isCorrect = false;
            feedback = `Incorrect response (-${q.negativeMarks} mark penalty).`;
          }
        }
      } else if (q.type === 'CODING') {
        const code = studentAns?.codeSolution || '';
        const language = studentAns?.language || 'python';

        if (!code || code.trim().length < 5) {
          marksAwarded = 0;
          feedback = 'No code submitted.';
        } else {
          const testCases = q.testCases || [];
          const runResult = await CodeSandboxService.runCode(language, code, testCases);
          const ratio = testCases.length > 0 ? runResult.passedTests / testCases.length : 1;
          marksAwarded = Math.round(ratio * q.marks);
          isCorrect = runResult.passedTests === testCases.length;
          feedback = `Passed ${runResult.passedTests} of ${testCases.length} test cases.`;
        }
      }

      totalMarksAwarded += marksAwarded;
      evaluatedAnswers.push({
        questionId: qIdStr,
        selectedOptions: studentAns?.selectedOptions,
        codeSolution: studentAns?.codeSolution,
        language: studentAns?.language,
        marksAwarded,
        maxMarks: q.marks,
        isCorrect,
        feedback,
      });
    }

    if (totalMarksAwarded < 0) totalMarksAwarded = 0;

    const scorePercentage = maxPossibleMarks > 0 ? Math.round((totalMarksAwarded / maxPossibleMarks) * 100) : 0;
    const passed = scorePercentage >= assessment.passingScore; // Must meet passingScore (e.g. 70.0%)

    // Record Attempt in database
    const attempt = await Attempt.create({
      assessmentId: assessment._id,
      moduleId,
      userId,
      totalScore: totalMarksAwarded,
      maxPossibleScore: maxPossibleMarks,
      scorePercentage,
      passed,
      tabSwitches,
      answers: evaluatedAnswers,
      submittedAt: new Date(),
    });

    // ==========================================
    // GATED PROGRESSION ENGINE
    // ==========================================
    let nextModuleUnlocked: any = null;

    if (passed) {
      // 1. Mark current module as COMPLETED
      currentModule.status = 'COMPLETED';
      currentModule.bestScore = Math.max(currentModule.bestScore || 0, scorePercentage);
      currentModule.completedAt = new Date();

      // 2. Unlock subsequent module (if exists)
      const nextIndex = currentModuleIndex + 1;
      if (nextIndex < roadmap.modules.length) {
        const nextMod = roadmap.modules[nextIndex];
        if (nextMod.status === 'LOCKED') {
          nextMod.status = 'UNLOCKED';
          nextModuleUnlocked = {
            _id: nextMod._id,
            title: nextMod.title,
            orderIndex: nextMod.orderIndex,
          };
        }
      }

      await roadmap.save();
    } else {
      // Keep in progress for re-attempt
      currentModule.status = 'IN_PROGRESS';
      await roadmap.save();
    }

    sendSuccess(res, passed ? 'Assessment Passed! Gated module unlocked.' : 'Assessment Completed.', {
      attemptId: attempt._id,
      totalMarksAwarded,
      maxPossibleMarks,
      scorePercentage,
      passingScore: assessment.passingScore,
      passed,
      tabSwitches,
      currentModuleStatus: currentModule.status,
      nextModuleUnlocked,
      answers: evaluatedAnswers,
    });
  } catch (error: any) {
    console.error('Error submitting module assessment:', error);
    sendError(res, error.message || 'Error processing assessment submission', 500);
  }
};
