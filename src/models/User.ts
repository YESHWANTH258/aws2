import mongoose, { Document, Schema } from 'mongoose';
import type { User as UserType, UserRole } from '@/types';

export interface IUser extends Omit<UserType, 'id'>, Document {
  _id: mongoose.Types.ObjectId;
}

const UserSchema = new Schema<IUser>({
  workerId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  role: {
    type: String,
    enum: ['engineer', 'contractor', 'worker'],
    required: true,
  },
}, {
  timestamps: true,
});

// Create indexes
UserSchema.index({ workerId: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ name: 1 });

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
