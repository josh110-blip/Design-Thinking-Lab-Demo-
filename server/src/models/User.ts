import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  collegeName: string;
  department: string;
  yearOfStudy: string;
  studentRegNo: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    collegeName: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    yearOfStudy: { type: String, required: true, trim: true },
    studentRegNo: { type: String, required: true, trim: true, index: true },
    avatarUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
