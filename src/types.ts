// Types for the Construction Management System

export type UserRole = 'contractor' | 'engineer' | 'worker';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export type TaskStatus = 'not-started' | 'in-progress' | 'completed' | 'pending-verification';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: string;
  assigneeRole: UserRole;
  dueDate: string;
  completedAt?: string;
  completionPhotoUrl?: string;
  comments?: string;
  sitePlanZone: string;
}

export interface SitePlan {
  id: string;
  name: string;
  imageUrl: string;
  annotations: SitePlanAnnotation[];
}

export interface SitePlanAnnotation {
  zoneId: string;
  taskId: string;
  label: string;
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  status: TaskStatus;
}

export type MaterialStatus = 'available' | 'low-stock' | 'out-of-stock';

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status: MaterialStatus;
}

// Enhanced types for the requirements
export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold';
  contractorId: string;
  progress: number; // percentage
}

export interface Engineer extends User {
  role: 'engineer';
  specialization?: string;
  certifications?: string[];
}

export interface Worker extends User {
  role: 'worker';
  skills?: string[];
  shiftType?: 'day' | 'night' | 'rotating';
}

export interface Contractor extends User {
  role: 'contractor';
  company: string;
  licenseNumber: string;
}

export interface TaskProgress {
  taskId: string;
  workerId: string;
  photoProofs: string[];
  progressPercentage: number;
  lastUpdated: string;
  notes?: string;
}

export interface ResourceAllocation {
  taskId: string;
  workerId: string;
  materials: {
    materialId: string;
    allocatedQuantity: number;
    allocatedDate: string;
  }[];
  equipment: {
    equipmentId: string;
    allocatedDate: string;
    returnDate?: string;
  }[];
}

export interface AIComment {
  id: string;
  taskId: string;
  workerId: string;
  comment: string;
  aiCategory: 'materials' | 'safety' | 'quality' | 'schedule' | 'equipment' | 'general';
  aiRecommendation: string;
  confidence: number;
  timestamp: string;
  processed: boolean;
}