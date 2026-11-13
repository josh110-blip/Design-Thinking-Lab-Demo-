import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { ProctoringEvent, ExamAttempt } from '../models/index.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const logProctoringEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { attemptId, eventType, confidence, metadata } = req.body;

    if (!attemptId || !eventType) {
      sendError(res, 'attemptId and eventType are required', 400);
      return;
    }

    const event = await ProctoringEvent.create({
      attemptId,
      userId,
      eventType,
      confidence: confidence || 1.0,
      metadata: metadata || {},
      timestamp: new Date(),
    });

    if (eventType === 'tab_switch' || eventType === 'fullscreen_exit') {
      await ExamAttempt.findByIdAndUpdate(attemptId, {
        $inc: { tabSwitchCount: 1 },
      });
    }

    sendSuccess(res, 'Proctoring telemetry recorded', { eventId: event._id });
  } catch (error: any) {
    sendError(res, error.message || 'Error recording proctoring event', 500);
  }
};
