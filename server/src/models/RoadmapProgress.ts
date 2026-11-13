import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IRoadmapProgress extends Document {
  userId: Types.ObjectId;
  careerTrackId: string;
  completedTopics: string[];
  inProgressTopics: string[];
  completionPercentage: number;
  lastActivityAt: Date;
  updatedAt: Date;
}

const RoadmapProgressSchema = new Schema<IRoadmapProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerTrackId: { type: String, required: true, index: true },
    completedTopics: [{ type: String }],
    inProgressTopics: [{ type: String }],
    completionPercentage: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

RoadmapProgressSchema.index({ userId: 1, careerTrackId: 1 }, { unique: true });

export const RoadmapProgress = mongoose.model<IRoadmapProgress>('RoadmapProgress', RoadmapProgressSchema);
