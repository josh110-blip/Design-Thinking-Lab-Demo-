import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProctoringEvent extends Document {
  attemptId: Types.ObjectId;
  userId: Types.ObjectId;
  eventType:
    | 'face_absent'
    | 'multiple_faces'
    | 'audio_spike'
    | 'audio_anomaly'
    | 'tab_switch'
    | 'fullscreen_exit'
    | 'permission_lost'
    | 'camera_disconnected';
  confidence: number;
  timestamp: Date;
  metadata?: Record<string, string>;
}

const ProctoringEventSchema = new Schema<IProctoringEvent>(
  {
    attemptId: { type: Schema.Types.ObjectId, ref: 'ExamAttempt', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    eventType: {
      type: String,
      enum: [
        'face_absent',
        'multiple_faces',
        'audio_spike',
        'audio_anomaly',
        'tab_switch',
        'fullscreen_exit',
        'permission_lost',
        'camera_disconnected',
      ],
      required: true,
      index: true,
    },
    confidence: { type: Number, default: 1.0 },
    timestamp: { type: Date, default: Date.now },
    metadata: { type: Map, of: String },
  },
  { timestamps: true }
);

export const ProctoringEvent = mongoose.model<IProctoringEvent>('ProctoringEvent', ProctoringEventSchema);
