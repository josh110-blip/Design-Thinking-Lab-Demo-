import mongoose, { Document, Schema } from 'mongoose';

export interface IRoadmapResource {
  title: string;
  url: string;
  type: 'doc' | 'video' | 'article' | 'tutorial';
}

export interface IRoadmapTopic {
  topicId: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
  resources: IRoadmapResource[];
}

export interface IRoadmapStage {
  stageId: string;
  title: string;
  order: number;
  topics: IRoadmapTopic[];
}

export interface ICareerRoadmap extends Document {
  careerTrackId: string;
  title: string;
  description: string;
  estimatedWeeks: number;
  stages: IRoadmapStage[];
  createdAt: Date;
  updatedAt: Date;
}

const CareerRoadmapSchema = new Schema<ICareerRoadmap>(
  {
    careerTrackId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    estimatedWeeks: { type: Number, default: 16 },
    stages: [
      {
        stageId: { type: String, required: true },
        title: { type: String, required: true },
        order: { type: Number, required: true },
        topics: [
          {
            topicId: { type: String, required: true },
            title: { type: String, required: true },
            description: { type: String, default: '' },
            difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
            prerequisites: [{ type: String }],
            resources: [
              {
                title: { type: String },
                url: { type: String },
                type: { type: String, enum: ['doc', 'video', 'article', 'tutorial'], default: 'doc' },
              },
            ],
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

export const CareerRoadmap = mongoose.model<ICareerRoadmap>('CareerRoadmap', CareerRoadmapSchema);
