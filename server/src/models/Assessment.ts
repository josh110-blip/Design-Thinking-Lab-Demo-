import mongoose, { Document, Schema, Types } from 'mongoose';

export type AssessmentQuestionType = 'MCQ_SINGLE' | 'MCQ_MULTI' | 'CODING';

export interface IAssessmentQuestion {
  _id?: Types.ObjectId;
  type: AssessmentQuestionType;
  prompt: string;
  options?: { id: string; text: string }[];
  correctAnswer?: string[]; // e.g. ["A"] for single, ["A", "C"] for multi
  starterCode?: Record<string, string>; // e.g. { python: "...", cpp: "...", javascript: "..." }
  testCases?: { input: string; expectedOutput: string; isHidden: boolean }[];
  marks: number; // default: 4 (JEE style)
  negativeMarks: number; // default: 1.0 (JEE style)
}

export interface IAssessment extends Document {
  moduleId: string; // Module ID string or ObjectId
  roadmapId?: Types.ObjectId;
  title: string;
  durationMinutes: number;
  passingScore: number; // Percentage required to pass (default: 70.0)
  questions: IAssessmentQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

const AssessmentQuestionSchema = new Schema<IAssessmentQuestion>(
  {
    type: {
      type: String,
      enum: ['MCQ_SINGLE', 'MCQ_MULTI', 'CODING'],
      required: true,
    },
    prompt: { type: String, required: true },
    options: [{ id: String, text: String }],
    correctAnswer: [{ type: String }],
    starterCode: { type: Map, of: String },
    testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }],
    marks: { type: Number, default: 4 },
    negativeMarks: { type: Number, default: 1.0 },
  },
  { _id: true }
);

const AssessmentSchema = new Schema<IAssessment>(
  {
    moduleId: { type: String, required: true, index: true },
    roadmapId: { type: Schema.Types.ObjectId, ref: 'UserRoadmap' },
    title: { type: String, required: true },
    durationMinutes: { type: Number, default: 60 },
    passingScore: { type: Number, default: 70.0 },
    questions: [AssessmentQuestionSchema],
  },
  { timestamps: true }
);

export const Assessment = mongoose.model<IAssessment>('Assessment', AssessmentSchema);
