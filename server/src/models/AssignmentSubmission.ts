import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAssignmentSubmission extends Document {
  assignmentId: Types.ObjectId;
  userId: Types.ObjectId;
  submissionContent: {
    selectedOption?: number;
    submittedCode?: string;
    language?: string;
    textAnswer?: string;
  };
  score: number;
  maxScore: number;
  feedback: string;
  aiEvaluated: boolean;
  submittedAt: Date;
}

const AssignmentSubmissionSchema = new Schema<IAssignmentSubmission>(
  {
    assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    submissionContent: {
      selectedOption: { type: Number },
      submittedCode: { type: String },
      language: { type: String },
      textAnswer: { type: String },
    },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    feedback: { type: String, default: '' },
    aiEvaluated: { type: Boolean, default: false },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate assignment submissions spam
AssignmentSubmissionSchema.index({ assignmentId: 1, userId: 1 }, { unique: true });

export const AssignmentSubmission = mongoose.model<IAssignmentSubmission>(
  'AssignmentSubmission',
  AssignmentSubmissionSchema
);
