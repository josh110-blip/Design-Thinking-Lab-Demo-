import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IQuestionResult {
  questionId: Types.ObjectId;
  marksAwarded: number;
  maxMarks: number;
  isCorrect: boolean;
  feedback: string;
}

export interface IExamResult extends Document {
  attemptId: Types.ObjectId;
  examId: Types.ObjectId;
  userId: Types.ObjectId;
  totalScore: number;
  maxMarks: number;
  percentage: number;
  isPassed: boolean;
  questionBreakdown: IQuestionResult[];
  proctoringSummary: {
    totalFlags: number;
    flagSummary: { eventType: string; count: number }[];
  };
  evaluatedAt: Date;
}

const ExamResultSchema = new Schema<IExamResult>(
  {
    attemptId: { type: Schema.Types.ObjectId, ref: 'ExamAttempt', required: true, unique: true, index: true },
    examId: { type: Schema.Types.ObjectId, ref: 'Examination', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    totalScore: { type: Number, required: true },
    maxMarks: { type: Number, required: true },
    percentage: { type: Number, required: true },
    isPassed: { type: Boolean, required: true },
    questionBreakdown: [
      {
        questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
        marksAwarded: { type: Number, required: true },
        maxMarks: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true },
        feedback: { type: String, default: '' },
      },
    ],
    proctoringSummary: {
      totalFlags: { type: Number, default: 0 },
      flagSummary: [{ eventType: String, count: Number }],
    },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ExamResult = mongoose.model<IExamResult>('ExamResult', ExamResultSchema);
