import mongoose, { Document, Schema } from 'mongoose';
import type { SitePlan as SitePlanType } from '@/types';

export interface ISitePlan extends Omit<SitePlanType, 'id'>, Document {
  _id: mongoose.Types.ObjectId;
}

const AnnotationSchema = new Schema({
  zoneId: {
    type: String,
    required: true,
  },
  taskId: {
    type: String,
  },
  label: {
    type: String,
    required: true,
  },
  coordinates: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed', 'pending-verification'],
  },
});

const SitePlanSchema = new Schema<ISitePlan>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  imageUrl: {
    type: String,
    required: true,
    trim: true,
  },
  annotations: [AnnotationSchema],
}, {
  timestamps: true,
});

// Create indexes
SitePlanSchema.index({ name: 1 });
SitePlanSchema.index({ 'annotations.zoneId': 1 });
SitePlanSchema.index({ 'annotations.taskId': 1 });

export const SitePlan = mongoose.models.SitePlan || mongoose.model<ISitePlan>('SitePlan', SitePlanSchema);
