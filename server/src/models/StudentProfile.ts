import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  careerGoal: string;
  technicalInterests: string[];
  knownLanguages: string[];
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  dailyAvailabilityHours: number;
  shortTermObjective: string;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    careerGoal: { type: String, required: true, index: true },
    technicalInterests: [{ type: String }],
    knownLanguages: [{ type: String }],
    skillLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    dailyAvailabilityHours: { type: Number, default: 2 },
    shortTermObjective: { type: String, default: '' },
    onboardingCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema);
