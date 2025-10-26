
export type UserRole = 'admin' | 'engineer' | 'contractor' | 'worker';
export type TaskStatus = 'not-started' | 'in-progress' | 'pending-verification' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface MaterialAllocation {
  materialName: string;
  needed: number;
  allocated: number;
  unit: string;
}

export interface Task {
  id: string;
  taskId: string; // Manual unique task ID (e.g., TSK-001)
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
  materials?: MaterialAllocation[]; // Material tracking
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
  workerId?: string; // Manual worker/engineer ID (e.g., WRK-001, ENG-001)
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
