'use client';

import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { initializeApp, getApps } from 'firebase/app';

export interface PhotoUploadResult {
  success: boolean;
  url?: string;
  error?: string;
  fileName?: string;
}

export interface PhotoUploadOptions {
  taskId: string;
  workerId: string;
  category?: 'progress' | 'completion' | 'issue' | 'safety';
  maxSize?: number; // in bytes, default 5MB
  allowedTypes?: string[]; // default: ['image/jpeg', 'image/png', 'image/webp']
}

// Firebase configuration - using public config for client-side
const firebaseConfig = {
  apiKey: "AIzaSyDqNbdeSBBU3JkDQEKYRI6KoxGRGbn1YwM", // Your existing API key from .env.local
  authDomain: "construction-connect.firebaseapp.com",
  projectId: "construction-connect",
  storageBucket: "construction-connect.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

// Initialize Firebase only if it hasn't been initialized
let app;
let storage;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  storage = getStorage(app);
} catch (error) {
  console.error('Firebase initialization error:', error);
}

/**
 * Upload photo to Firebase Storage
 */
export async function uploadTaskPhoto(
  file: File, 
  options: PhotoUploadOptions
): Promise<PhotoUploadResult> {
  try {
    if (!storage) {
      return {
        success: false,
        error: 'Firebase storage not initialized'
      };
    }

    // Validation
    const maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB default
    const allowedTypes = options.allowedTypes || ['image/jpeg', 'image/png', 'image/webp'];
    
    if (file.size > maxSize) {
      return {
        success: false,
        error: `File size too large. Maximum size is ${maxSize / 1024 / 1024}MB`
      };
    }
    
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`
      };
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExtension}`;
    const category = options.category || 'progress';
    
    // Create storage path: tasks/{taskId}/{category}/{workerId}/{fileName}
    const storagePath = `tasks/${options.taskId}/${category}/${options.workerId}/${fileName}`;
    const storageRef = ref(storage, storagePath);
    
    // Upload file
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        taskId: options.taskId,
        workerId: options.workerId,
        category: category,
        originalName: file.name,
        uploadedAt: new Date().toISOString()
      }
    });
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return {
      success: true,
      url: downloadURL,
      fileName: fileName
    };
    
  } catch (error) {
    console.error('Photo upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
}

/**
 * Upload multiple photos for a task
 */
export async function uploadMultipleTaskPhotos(
  files: File[],
  options: PhotoUploadOptions
): Promise<PhotoUploadResult[]> {
  const uploadPromises = files.map(file => uploadTaskPhoto(file, options));
  return Promise.all(uploadPromises);
}

/**
 * Client-side photo upload handler
 */
export async function handlePhotoUpload(
  fileInput: HTMLInputElement,
  options: PhotoUploadOptions
): Promise<PhotoUploadResult[]> {
  if (!fileInput.files || fileInput.files.length === 0) {
    return [{ success: false, error: 'No files selected' }];
  }
  
  const files = Array.from(fileInput.files);
  return uploadMultipleTaskPhotos(files, options);
}

/**
 * Compress image before upload (client-side)
 */
export function compressImage(
  file: File, 
  maxWidth: number = 1920, 
  maxHeight: number = 1080, 
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          const compressedFile = new File([blob!], file.name, {
            type: 'image/jpeg',
            lastModified: Date.now()
          });
          resolve(compressedFile);
        },
        'image/jpeg',
        quality
      );
    };
    
    img.src = URL.createObjectURL(file);
  });
}
