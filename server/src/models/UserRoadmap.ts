import mongoose, { Document, Schema, Types } from 'mongoose';

export type ModuleStatus = 'LOCKED' | 'UNLOCKED' | 'IN_PROGRESS' | 'COMPLETED';

export type ResourceType = 'WEBSITE' | 'YOUTUBE' | 'TUTORIAL' | 'GIT_REPO' | 'DOCUMENTATION';

export interface ICuratedResource {
  _id?: Types.ObjectId;
  title: string;
  url: string;
  type: ResourceType;
  relevanceTag: string;
  relevanceScore: number;
  careerAlignmentNote: string;
  estimatedTimeMinutes: number;
}

export interface IRoadmapModule {
  _id: Types.ObjectId;
  orderIndex: number;
  title: string;
  description: string;
  topics: string[];
  status: ModuleStatus;
  assessmentId?: Types.ObjectId;
  resources: ICuratedResource[];
  bestScore?: number;
  completedAt?: Date;
}

export interface IUserRoadmap extends Document {
  userId: Types.ObjectId;
  careerPath: string;
  skillLevel: string;
  title: string;
  modules: IRoadmapModule[];
  createdAt: Date;
  updatedAt: Date;
}

const CuratedResourceSchema = new Schema<ICuratedResource>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    type: {
      type: String,
      enum: ['WEBSITE', 'YOUTUBE', 'TUTORIAL', 'GIT_REPO', 'DOCUMENTATION'],
      required: true,
    },
    relevanceTag: { type: String, default: 'Core Topic' },
    relevanceScore: { type: Number, default: 0.95 },
    careerAlignmentNote: { type: String, default: 'Directly applicable to career track' },
    estimatedTimeMinutes: { type: Number, default: 30 },
  },
  { _id: true }
);

const RoadmapModuleSchema = new Schema<IRoadmapModule>(
  {
    orderIndex: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    topics: [{ type: String }],
    status: {
      type: String,
      enum: ['LOCKED', 'UNLOCKED', 'IN_PROGRESS', 'COMPLETED'],
      default: 'LOCKED',
    },
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment' },
    resources: [CuratedResourceSchema],
    bestScore: { type: Number },
    completedAt: { type: Date },
  },
  { _id: true }
);

const UserRoadmapSchema = new Schema<IUserRoadmap>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerPath: { type: String, required: true },
    skillLevel: { type: String, default: 'Intermediate' },
    title: { type: String, required: true },
    modules: [RoadmapModuleSchema],
  },
  { timestamps: true }
);

export const UserRoadmap = mongoose.model<IUserRoadmap>('UserRoadmap', UserRoadmapSchema);
