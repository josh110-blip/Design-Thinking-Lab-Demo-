import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, StudentProfile, LearningStreak } from '../models/index.js';
import { signToken } from '../utils/token.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      fullName,
      email,
      password,
      collegeName,
      department,
      yearOfStudy,
      studentRegNo,
    } = req.body;

    if (!fullName || !email || !password || !collegeName || !department || !yearOfStudy || !studentRegNo) {
      sendError(res, 'All required registration fields must be provided.', 400);
      return;
    }

    if (password.length < 6) {
      sendError(res, 'Password must be at least 6 characters long.', 400);
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      sendError(res, 'An account with this email address already exists.', 409);
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'student',
      collegeName: collegeName.trim(),
      department: department.trim(),
      yearOfStudy: String(yearOfStudy).trim(),
      studentRegNo: studentRegNo.trim(),
    });

    // Initialize empty learning streak
    await LearningStreak.create({
      userId: newUser._id,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: '',
      activeDates: [],
    });

    const token = signToken({
      userId: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
    });

    sendSuccess(
      res,
      'Registration successful. Please proceed to career track selection.',
      {
        token,
        user: {
          id: newUser._id,
          fullName: newUser.fullName,
          email: newUser.email,
          role: newUser.role,
          collegeName: newUser.collegeName,
          department: newUser.department,
          yearOfStudy: newUser.yearOfStudy,
          studentRegNo: newUser.studentRegNo,
        },
      },
      201
    );
  } catch (error: any) {
    console.error('Signup error:', error);
    sendError(res, error.message || 'Internal server error during registration', 500);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      sendError(res, 'Email and password are required', 400);
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      sendError(res, 'Invalid email or password credentials', 401);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      sendError(res, 'Invalid email or password credentials', 401);
      return;
    }

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const studentProfile = await StudentProfile.findOne({ userId: user._id });

    sendSuccess(res, 'Login successful', {
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        collegeName: user.collegeName,
        department: user.department,
        yearOfStudy: user.yearOfStudy,
        studentRegNo: user.studentRegNo,
        careerGoal: studentProfile?.careerGoal || null,
        onboardingCompleted: !!studentProfile?.onboardingCompleted,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    sendError(res, error.message || 'Internal server error during login', 500);
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }

    const studentProfile = await StudentProfile.findOne({ userId: user._id });
    const streak = await LearningStreak.findOne({ userId: user._id });

    sendSuccess(res, 'User profile fetched', {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        collegeName: user.collegeName,
        department: user.department,
        yearOfStudy: user.yearOfStudy,
        studentRegNo: user.studentRegNo,
        careerGoal: studentProfile?.careerGoal || null,
        onboardingCompleted: !!studentProfile?.onboardingCompleted,
        skillLevel: studentProfile?.skillLevel || 'beginner',
        currentStreak: streak?.currentStreak || 0,
      },
    });
  } catch (error: any) {
    sendError(res, error.message || 'Error fetching user session', 500);
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  sendSuccess(res, 'Logged out successfully');
};
