import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware.js';
import { sendError } from '../utils/apiResponse.js';

export const requireRole = (allowedRole: 'student' | 'admin') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401);
      return;
    }

    if (req.user.role !== allowedRole) {
      sendError(res, `Access denied. Requires ${allowedRole} privilege.`, 403);
      return;
    }

    next();
  };
};
