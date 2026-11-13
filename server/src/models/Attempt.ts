import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IModuleAttemptAnswer {
  questionId: string;
  selectedOptions?: string[]; // for MCQs
  codeSolution?: string; // for CODING
  language?: string;
  marksAwarded: number;
  maxMarks: number;
  isCorrect: boolean;
  feedback?: string;
}

export interface IAttempt extends Document {
  assessmentId: Types.ObjectId;
  moduleId: string;
  userId: Types.ObjectId;
  totalScore: number;
  maxPossibleScore: number;
  scorePercentage: number;
  passed: boolean;
  tabSwitches: number;
  answers: IModuleAttemptAnswer[];
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttemptSchema = new Schema<IAttempt>(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
    moduleId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    totalScore: { type: Number, required: true },
    maxPossibleScore: { type: Number, required: true },
    scorePercentage: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    tabSwitches: { type: Number, default: 0 },
    answers: [
      {
        questionId: { type: String, required: true },
        selectedOptions: [{ type: String }],
        codeSolution: { type: String },
        language: { type: String },
        marksAwarded: { type: Number, required: true },
        maxMarks: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true },
        feedback: { type: String },
      },
    ],
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Attempt = mongoose.model<IAttempt>('Attempt', AttemptSchema);
