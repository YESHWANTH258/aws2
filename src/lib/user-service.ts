'use server';

import connectDB from '@/lib/mongodb';
import { UserModel } from '@/lib/models';
import { generateUserId } from '@/lib/id-generators';
import type { User, UserRole } from '@/types';
import bcrypt from 'bcryptjs';

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  password: string;
  // Role-specific fields
  specialization?: string; // For engineers
  certifications?: string[]; // For engineers
  skills?: string[]; // For workers
  shiftType?: 'day' | 'night' | 'rotating'; // For workers
  company?: string; // For contractors
  licenseNumber?: string; // For contractors
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
  token?: string;
}

export interface UserSearchFilters {
  role?: UserRole;
  isActive?: boolean;
  company?: string;
  skills?: string[];
}

/**
 * Create a new user with unique ID generation and MongoDB storage
 */
export async function createUser(input: CreateUserInput): Promise<AuthResult> {
  try {
    await connectDB();
    
    // Check if user already exists
    const existingUser = await UserModel.findOne({ email: input.email });
    if (existingUser) {
      return {
        success: false,
        error: 'User with this email already exists'
      };
    }
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(input.password, saltRounds);
    
    // Generate unique user ID based on role
    const userId = generateUserId(input.role);
    
    // Create user document
    const userData = {
      id: userId,
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      password: hashedPassword,
      isActive: true,
      createdAt: new Date(),
      lastLogin: null,
      // Role-specific fields
      ...(input.role === 'engineer' && {
        specialization: input.specialization,
        certifications: input.certifications || []
      }),
      ...(input.role === 'worker' && {
        skills: input.skills || [],
        shiftType: input.shiftType || 'day'
      }),
      ...(input.role === 'contractor' && {
        company: input.company,
        licenseNumber: input.licenseNumber
      })
    };
    
    const newUser = new UserModel(userData);
    await newUser.save();
    
    // Return user without password
    const { password, ...userWithoutPassword } = newUser.toObject();
    
    return {
      success: true,
      user: userWithoutPassword as User
    };
    
  } catch (error) {
    console.error('Create user error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create user'
    };
  }
}
