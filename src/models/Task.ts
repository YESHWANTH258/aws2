import mongoose, { Document, Schema } from 'mongoose';
import type { Task as TaskType, UserRole } from '@/types';

export interface ITask extends Omit<TaskType, 'id'>, Document {
  _id: mongoose.Types.ObjectId;
}

const TaskSchema = new Schema<ITask>({
  taskId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed', 'pending-verification'],
    default: 'not-started',
  },
  assignedTo: {
    type: String,
    trim: true,
  },
  assigneeRole: {
    type: String,
    enum: ['engineer', 'contractor', 'worker'],
  },
  dueDate: {
    type: Date,
  },
  completedAt: {
    type: Date,
  },
  completionPhotoUrl: {
    type: String,
    trim: true,
  },
  comments: {
    type: String,
    trim: true,
  },
  sitePlanZone: {
    type: String,
    trim: true,
  },
  materials: [{
    materialName: { type: String, required: true },
    needed: { type: Number, required: true },
    allocated: { type: Number, default: 0 },
    unit: { type: String, required: true },
  }],
}, {
  timestamps: true, // This adds createdAt and updatedAt automatically
});

// Create indexes for better query performance
TaskSchema.index({ taskId: 1 });
TaskSchema.index({ status: 1 });
TaskSchema.index({ assignedTo: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ createdAt: -1 });

export const Task = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);
