
export type UserRole = 'admin' | 'engineer' | 'contractor' | 'worker';
export type TaskStatus = 'not-started' | 'in-progress' | 'pending-verification' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  assignedTo: string[]; // Array of User IDs
  assignedBy: string; // User ID who assigned the task
  priority?: TaskPriority;
  dueDate: string; // ISO Date string
  completedAt?: string; // ISO Date string
  createdAt: string; // ISO Date string
  updatedAt?: string; // ISO Date string
  estimatedHours?: number;
  actualHours?: number;
  progress?: number; // 0-100
  completionPhotoUrl?: string;
  comments?: string;
  sitePlanZone?: string; // ID or coordinates for site plan
  materialRequirements?: string[];
}

export interface SitePlan {
  id: string;
  name: string;
  imageUrl: string;
  annotations: Array<{
    zoneId: string;
    taskId?: string;
    label: string;
    coordinates: { x: number; y: number; width: number; height: number };
    status?: 'not-started' | 'in-progress' | 'completed';
  }>;
}

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status?: 'available' | 'low-stock' | 'out-of-stock';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  specialization?: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}
