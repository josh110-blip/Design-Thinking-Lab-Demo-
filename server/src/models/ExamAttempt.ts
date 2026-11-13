import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAttemptAnswer {
  questionId: Types.ObjectId;
  selectedOption?: number;
  codeSolution?: string;
  language?: string;
  theoryAnswer?: string;
  isMarkedForReview: boolean;
}

export interface IExamAttempt extends Document {
  examId: Types.ObjectId;
  userId: Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  maxAllowedEndTime: Date;
  status: 'in-progress' | 'submitted' | 'timed-out' | 'flagged';
  answers: IAttemptAnswer[];
  tabSwitchCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ExamAttemptSchema = new Schema<IExamAttempt>(
  {
    examId: { type: Schema.Types.ObjectId, ref: 'Examination', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    maxAllowedEndTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['in-progress', 'submitted', 'timed-out', 'flagged'],
      default: 'in-progress',
      index: true,
    },
    answers: [
      {
        questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
        selectedOption: { type: Number },
        codeSolution: { type: String },
        language: { type: String },
        theoryAnswer: { type: String },
        isMarkedForReview: { type: Boolean, default: false },
      },
    ],
    tabSwitchCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ExamAttempt = mongoose.model<IExamAttempt>('ExamAttempt', ExamAttemptSchema);
