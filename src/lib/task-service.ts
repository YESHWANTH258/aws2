import type { Task, TaskStatus } from '@/types';

export interface TaskUpdateData {
  status: TaskStatus;
  progress?: number;
  notes?: string;
  actualHours?: number;
}

export class TaskService {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';

  /**
   * Get tasks assigned to a specific user
   */
  async getMyTasks(userId: string): Promise<Task[]> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/user/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch tasks: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching user tasks:', error);
      throw error;
    }
  }

  /**
   * Get a specific task by ID
   */
  async getTask(taskId: string): Promise<Task> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  }

  /**
   * Update task status and progress
   */
  async updateTaskStatus(
    taskId: string, 
    updateData: TaskUpdateData,
    updatedBy: string
  ): Promise<Task> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...updateData,
          updatedBy,
          updatedAt: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating task status:', error);
      throw error;
    }
  }

  /**
   * Add progress notes to a task
   */
  async addTaskProgress(
    taskId: string,
    workerId: string,
    progressData: {
      hoursWorked: number;
      progressPercentage: number;
      notes?: string;
      photosUrls?: string[];
    }
  ): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...progressData,
          workerId,
          date: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to add task progress: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error adding task progress:', error);
      throw error;
    }
  }

  /**
   * Get task progress history
   */
  async getTaskProgress(taskId: string): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/progress`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch task progress: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching task progress:', error);
      throw error;
    }
  }

  /**
   * Assign a task to workers
   */
  async assignTask(
    taskId: string,
    workerIds: string[],
    assignedBy: string
  ): Promise<Task> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}/assign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assignedTo: workerIds,
          assignedBy,
          updatedAt: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to assign task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error assigning task:', error);
      throw error;
    }
  }

  /**
   * Get tasks by project
   */
  async getProjectTasks(projectId: string): Promise<Task[]> {
    try {
      const response = await fetch(`${this.baseUrl}/projects/${projectId}/tasks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch project tasks: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching project tasks:', error);
      throw error;
    }
  }

  /**
   * Create a new task
   */
  async createTask(taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...taskData,
          createdAt: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create task: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to delete task: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }
}

// Export a singleton instance
export const taskService = new TaskService();