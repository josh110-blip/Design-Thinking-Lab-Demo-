import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IQuestion extends Document {
  type: 'mcq' | 'coding' | 'theory';
  category: string;
  title: string;
  problemStatement: string;
  marks: number;
  difficulty: 'easy' | 'medium' | 'hard';
  mcqData?: {
    options: { id: number; text: string }[];
    correctOptionId: number;
  };
  codingData?: {
    supportedLanguages: string[];
    starterCode: Record<string, string>;
    testCases: { input: string; expectedOutput: string; isHidden: boolean }[];
  };
  theoryData?: {
    referenceRubric: string;
    keyConcepts: string[];
  };
  createdAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    type: { type: String, enum: ['mcq', 'coding', 'theory'], required: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    problemStatement: { type: String, required: true },
    marks: { type: Number, default: 5 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    mcqData: {
      options: [{ id: Number, text: String }],
      correctOptionId: { type: Number, select: false }, // Never exposed in questions list
    },
    codingData: {
      supportedLanguages: [{ type: String }],
      starterCode: { type: Map, of: String },
      testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }],
    },
    theoryData: {
      referenceRubric: { type: String },
      keyConcepts: [{ type: String }],
    },
  },
  { timestamps: true }
);

export const Question = mongoose.model<IQuestion>('Question', QuestionSchema);
