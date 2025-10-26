'use server';
import type { Task, UserRole } from '@/types';
import connectDB from '@/lib/mongodb';
import { Task as TaskModel } from '@/models/Task';
import { revalidatePath } from 'next/cache';

// Helper function to convert MongoDB document to Task type
const convertToTask = (doc: any): Task => {
  return {
    id: doc._id.toString(),
    taskId: doc.taskId,
    title: doc.title,
    description: doc.description,
    status: doc.status,
    assignedTo: doc.assignedTo,
    assigneeRole: doc.assigneeRole,
    dueDate: doc.dueDate?.toISOString(),
    completedAt: doc.completedAt?.toISOString(),
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
    completionPhotoUrl: doc.completionPhotoUrl,
    comments: doc.comments,
    sitePlanZone: doc.sitePlanZone,
    materials: doc.materials || [],
  };
};

export async function getTasks(): Promise<Task[]> {
  console.log("Server Action: getTasks called. Fetching from MongoDB.");
  try {
    await connectDB();
    
    const tasks = await TaskModel.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    
    return tasks.map(convertToTask);
  } catch (error) {
    console.error("Error fetching tasks from MongoDB:", error);
    return [];
  }
}

export async function createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  console.log("Server Action: createTask called with data:", taskData);
  try {
    await connectDB();
    
    const { dueDate, completedAt, ...restOfTaskData } = taskData;

    const newTaskData = {
      ...restOfTaskData,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      completedAt: completedAt ? new Date(completedAt) : undefined,
    };

    const newTask = new TaskModel(newTaskData);
    const savedTask = await newTask.save();
    
    revalidatePath('/');

    return convertToTask(savedTask);
  } catch (error) {
    console.error("Error creating task in MongoDB:", error);
    throw new Error('Failed to create task in MongoDB.');
  }
}

export async function updateTaskStatus(taskId: string, status: Task['status']): Promise<Task | null> {
  console.log("Server Action: updateTaskStatus called for task:", taskId, "to status:", status);
  try {
    await connectDB();
    
    const updateData: any = {
      status: status,
    };

    if (status === 'completed') {
      updateData.completedAt = new Date();
    } else {
      // If the task is being moved to any status other than 'completed',
      // set completedAt to null
      updateData.completedAt = null;
    }
    
    const updatedTask = await TaskModel.findByIdAndUpdate(
      taskId,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!updatedTask) {
      throw new Error('Task not found');
    }
    
    revalidatePath('/');
    return convertToTask(updatedTask);
  } catch (error) {
    console.error("Error updating task status in MongoDB:", error);
    throw new Error('Failed to update task status in MongoDB.');
  }
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  try {
    await connectDB();
    
    const task = await TaskModel.findById(taskId).lean();
    return task ? convertToTask(task) : null;
  } catch (error) {
    console.error("Error fetching task by ID from MongoDB:", error);
    return null;
  }
}

export async function deleteTask(taskId: string): Promise<boolean> {
  try {
    await connectDB();
    
    const result = await TaskModel.findByIdAndDelete(taskId);
    revalidatePath('/');
    
    return !!result;
  } catch (error) {
    console.error("Error deleting task from MongoDB:", error);
    throw new Error('Failed to delete task from MongoDB.');
  }
}