import type { UserRole } from '@/types';

// Helper functions for generating unique IDs - Client-safe
export function generateUserId(role: UserRole): string {
  const prefix = {
    contractor: 'CON',
    engineer: 'ENG', 
    worker: 'WRK',
    admin: 'ADM'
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

export function generateTicketId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `TCK-${timestamp}-${random}`;
}

export function generateCommentId(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `CMT-${timestamp}-${random}`;
}