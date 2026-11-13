import mongoose, { Document, Schema } from 'mongoose';

export interface IAssignment extends Document {
  careerTrackId: string;
  relatedTopicId: string;
  title: string;
  description: string;
  type: 'mcq' | 'coding' | 'theory' | 'debugging';
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  totalMarks: number;
  content: {
    mcqOptions?: { text: string; isCorrect: boolean }[];
    starterCode?: string;
    testCases?: { input: string; expectedOutput: string; isHidden: boolean }[];
    referenceAnswer?: string;
  };
  scheduledDate: string; // 'YYYY-MM-DD'
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    careerTrackId: { type: String, required: true, index: true },
    relatedTopicId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'coding', 'theory', 'debugging'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    estimatedMinutes: { type: Number, default: 20 },
    totalMarks: { type: Number, default: 10 },
    content: {
      mcqOptions: [{ text: String, isCorrect: Boolean }],
      starterCode: { type: String },
      testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }],
      referenceAnswer: { type: String },
    },
    scheduledDate: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

export const Assignment = mongoose.model<IAssignment>('Assignment', AssignmentSchema);
