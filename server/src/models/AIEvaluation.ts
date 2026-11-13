import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAIEvaluation extends Document {
  resultId: Types.ObjectId;
  userId: Types.ObjectId;
  executiveSummary: string;
  skillProficiency: { skillName: string; scoreOutOf100: number }[];
  strengths: string[];
  weaknesses: string[];
  suggestedActionItems: string[];
  recommendedRoadmapTopics: { topicId: string; reason: string }[];
  providerUsed: 'gemini' | 'fallback-rubric';
  createdAt: Date;
}

const AIEvaluationSchema = new Schema<IAIEvaluation>(
  {
    resultId: { type: Schema.Types.ObjectId, ref: 'ExamResult', required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    executiveSummary: { type: String, required: true },
    skillProficiency: [{ skillName: String, scoreOutOf100: Number }],
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    suggestedActionItems: [{ type: String }],
    recommendedRoadmapTopics: [{ topicId: String, reason: String }],
    providerUsed: { type: String, enum: ['gemini', 'fallback-rubric'], default: 'fallback-rubric' },
  },
  { timestamps: true }
);

export const AIEvaluation = mongoose.model<IAIEvaluation>('AIEvaluation', AIEvaluationSchema);
