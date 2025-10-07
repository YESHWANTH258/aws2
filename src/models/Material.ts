import mongoose, { Document, Schema } from 'mongoose';
import type { Material as MaterialType } from '@/types';

export interface IMaterial extends Omit<MaterialType, 'id'>, Document {
  _id: mongoose.Types.ObjectId;
}

const MaterialSchema = new Schema<IMaterial>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  unit: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['available', 'low-stock', 'out-of-stock'],
    default: 'available',
  },
}, {
  timestamps: true,
});

// Create indexes
MaterialSchema.index({ name: 1 });
MaterialSchema.index({ status: 1 });
MaterialSchema.index({ quantity: 1 });

export const Material = mongoose.models.Material || mongoose.model<IMaterial>('Material', MaterialSchema);
