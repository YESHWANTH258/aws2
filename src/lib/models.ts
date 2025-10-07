import mongoose from 'mongoose';
import type { 
  User, Task, Project, Material, TaskProgress, 
  ResourceAllocation, AIComment, UserRole, TaskStatus, MaterialStatus 
} from '@/types';

// User Schema
const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['contractor', 'engineer', 'worker'], required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  // Role-specific fields
  specialization: { type: String }, // For engineers
  certifications: [{ type: String }], // For engineers
  skills: [{ type: String }], // For workers
  shiftType: { type: String, enum: ['day', 'night', 'rotating'] }, // For workers
  company: { type: String }, // For contractors
  licenseNumber: { type: String }, // For contractors
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date }
});

// Project Schema
const ProjectSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['planning', 'in-progress', 'completed', 'on-hold'], default: 'planning' },
  contractorId: { type: String, ref: 'User', required: true },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  budget: { type: Number },
  location: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Task Schema
const TaskSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  projectId: { type: String, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['not-started', 'in-progress', 'completed', 'pending-verification'], default: 'not-started' },
  assignedTo: { type: String, ref: 'User', required: true },
  assigneeRole: { type: String, enum: ['contractor', 'engineer', 'worker'], required: true },
  dueDate: { type: Date, required: true },
  completedAt: { type: Date },
  completionPhotoUrl: [{ type: String }], // Multiple photos
  comments: { type: String },
  sitePlanZone: { type: String },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  estimatedHours: { type: Number },
  actualHours: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Material Schema
const MaterialSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  status: { type: String, enum: ['available', 'low-stock', 'out-of-stock'], default: 'available' },
  cost: { type: Number },
  supplier: { type: String },
  category: { type: String }, // cement, steel, interior, etc.
  minStockLevel: { type: Number, default: 10 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Task Progress Schema
const TaskProgressSchema = new mongoose.Schema({
  taskId: { type: String, ref: 'Task', required: true },
  workerId: { type: String, ref: 'User', required: true },
  photoProofs: [{ type: String }], // URLs to uploaded photos
  progressPercentage: { type: Number, min: 0, max: 100, required: true },
  lastUpdated: { type: Date, default: Date.now },
  notes: { type: String },
  verifiedBy: { type: String, ref: 'User' }, // Engineer/Contractor who verified
  verifiedAt: { type: Date },
  location: {
    latitude: { type: Number },
    longitude: { type: Number }
  }
});

// Resource Allocation Schema
const ResourceAllocationSchema = new mongoose.Schema({
  taskId: { type: String, ref: 'Task', required: true },
  workerId: { type: String, ref: 'User', required: true },
  allocatedBy: { type: String, ref: 'User', required: true }, // Who allocated the resources
  materials: [{
    materialId: { type: String, ref: 'Material', required: true },
    allocatedQuantity: { type: Number, required: true },
    allocatedDate: { type: Date, default: Date.now },
    returnedQuantity: { type: Number, default: 0 },
    status: { type: String, enum: ['allocated', 'returned', 'consumed'], default: 'allocated' }
  }],
  equipment: [{
    equipmentId: { type: String, required: true },
    equipmentName: { type: String, required: true },
    allocatedDate: { type: Date, default: Date.now },
    returnDate: { type: Date },
    condition: { type: String, enum: ['good', 'fair', 'needs-repair'], default: 'good' }
  }],
  createdAt: { type: Date, default: Date.now }
});

// AI Comment Schema
const AICommentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  taskId: { type: String, ref: 'Task', required: true },
  workerId: { type: String, ref: 'User', required: true },
  comment: { type: String, required: true },
  aiCategory: { type: String, enum: ['materials', 'safety', 'quality', 'schedule', 'equipment', 'general'], required: true },
  aiRecommendation: { type: String, required: true },
  confidence: { type: Number, min: 0, max: 1, required: true },
  resourceAllocation: {
    materials: {
      cement: { type: String },
      interior: { type: String },
      steel: { type: String },
      bricks: { type: String },
      sand: { type: String },
      other: [{ type: String }]
    },
    equipment: [{ type: String }],
    priority: { type: String, enum: ['high', 'medium', 'low'] },
    reasoning: { type: String }
  },
  processed: { type: Boolean, default: false },
  processedBy: { type: String, ref: 'User' },
  processedAt: { type: Date },
  timestamp: { type: Date, default: Date.now }
});

// Equipment Schema
const EquipmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true }, // excavator, mixer, etc.
  status: { type: String, enum: ['available', 'in-use', 'maintenance', 'broken'], default: 'available' },
  condition: { type: String, enum: ['excellent', 'good', 'fair', 'poor'], default: 'good' },
  purchaseDate: { type: Date },
  lastMaintenance: { type: Date },
  nextMaintenance: { type: Date },
  assignedTo: { type: String, ref: 'User' },
  location: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Create Models - Only on server side
let UserModel: any = null;
let ProjectModel: any = null;
let TaskModel: any = null;
let MaterialModel: any = null;
let TaskProgressModel: any = null;
let ResourceAllocationModel: any = null;
let AICommentModel: any = null;
let EquipmentModel: any = null;

if (typeof window === 'undefined') {
  // Server-side only
  UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
  ProjectModel = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
  TaskModel = mongoose.models.Task || mongoose.model('Task', TaskSchema);
  MaterialModel = mongoose.models.Material || mongoose.model('Material', MaterialSchema);
  TaskProgressModel = mongoose.models.TaskProgress || mongoose.model('TaskProgress', TaskProgressSchema);
  ResourceAllocationModel = mongoose.models.ResourceAllocation || mongoose.model('ResourceAllocation', ResourceAllocationSchema);
  AICommentModel = mongoose.models.AIComment || mongoose.model('AIComment', AICommentSchema);
  EquipmentModel = mongoose.models.Equipment || mongoose.model('Equipment', EquipmentSchema);
}

export {
  UserModel,
  ProjectModel,
  TaskModel,
  MaterialModel,
  TaskProgressModel,
  ResourceAllocationModel,
  AICommentModel,
  EquipmentModel
};

// Helper functions for generating unique IDs
export function generateUserId(role: UserRole): string {
  const prefix = {
    contractor: 'CON',
    engineer: 'ENG', 
    worker: 'WRK'
  }[role];
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function generateTaskId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `TSK-${timestamp}-${random}`;
}

export function generateProjectId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `PRJ-${timestamp}-${random}`;
}

export function generateMaterialId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `MAT-${timestamp}-${random}`;
}

export function generateEquipmentId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `EQP-${timestamp}-${random}`;
}