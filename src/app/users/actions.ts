'use server';
import type { User } from '@/types';
import connectDB from '@/lib/mongodb';
import { User as UserModel } from '@/models/User';
import { revalidatePath } from 'next/cache';

// Helper function to convert MongoDB document to User type
const convertToUser = (doc: any): User => {
  return {
    id: doc._id.toString(),
    name: doc.name,
    role: doc.role,
  };
};

export async function getUsers(): Promise<User[]> {
  console.log("Server Action: getUsers called. Fetching from MongoDB.");
  try {
    await connectDB();
    
    const users = await UserModel.find()
      .sort({ name: 1 })
      .lean();
    
    return users.map(convertToUser);
  } catch (error) {
    console.error("Error fetching users from MongoDB:", error);
    return [];
  }
}

export async function createUser(userData: Omit<User, 'id'>): Promise<User> {
  console.log("Server Action: createUser called with data:", userData);
  try {
    await connectDB();
    
    const newUser = new UserModel(userData);
    const savedUser = await newUser.save();
    
    revalidatePath('/');
    return convertToUser(savedUser);
  } catch (error) {
    console.error("Error creating user in MongoDB:", error);
    throw new Error('Failed to create user in MongoDB.');
  }
}

export async function getUserById(userId: string): Promise<User | null> {
  try {
    await connectDB();
    
    const user = await UserModel.findById(userId).lean();
    return user ? convertToUser(user) : null;
  } catch (error) {
    console.error("Error fetching user by ID from MongoDB:", error);
    return null;
  }
}

export async function getUsersByRole(role: User['role']): Promise<User[]> {
  try {
    await connectDB();
    
    const users = await UserModel.find({ role })
      .sort({ name: 1 })
      .lean();
    
    return users.map(convertToUser);
  } catch (error) {
    console.error("Error fetching users by role from MongoDB:", error);
    return [];
  }
}
