import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILearningStreak extends Document {
  userId: Types.ObjectId;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // 'YYYY-MM-DD'
  activeDates: string[]; // List of 'YYYY-MM-DD'
  updatedAt: Date;
}

const LearningStreakSchema = new Schema<ILearningStreak>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: '' },
    activeDates: [{ type: String }],
  },
  { timestamps: true }
);

export const LearningStreak = mongoose.model<ILearningStreak>('LearningStreak', LearningStreakSchema);
