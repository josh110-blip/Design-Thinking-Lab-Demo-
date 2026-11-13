import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IExamination extends Document {
  title: string;
  careerTrackId: string;
  category: 'mcq' | 'coding' | 'comprehensive';
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  negativeMarkingPerWrong: number;
  instructions: string[];
  proctoringConfig: {
    cameraRequired: boolean;
    microphoneRequired: boolean;
    tabSwitchLimit: number;
  };
  questions: Types.ObjectId[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ExaminationSchema = new Schema<IExamination>(
  {
    title: { type: String, required: true },
    careerTrackId: { type: String, required: true, index: true },
    category: { type: String, enum: ['mcq', 'coding', 'comprehensive'], required: true },
    durationMinutes: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    passingMarks: { type: Number, required: true },
    negativeMarkingPerWrong: { type: Number, default: 0 },
    instructions: [{ type: String }],
    proctoringConfig: {
      cameraRequired: { type: Boolean, default: true },
      microphoneRequired: { type: Boolean, default: true },
      tabSwitchLimit: { type: Number, default: 3 },
    },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Examination = mongoose.model<IExamination>('Examination', ExaminationSchema);
