'use client';

import React from 'react';
import { MyTasks } from '@/components/tasks/my-tasks';
import type { User } from '@/types';

// Mock current user data - in a real app this would come from auth/session
const mockCurrentUser: User = {
  id: 'WRK001',
  name: 'John Smith',
  email: 'john.smith@construction.com',
  role: 'worker',
  phone: '+1-555-0123',
  specialization: 'Concrete Work',
  isActive: true,
  createdAt: '2024-01-15T08:00:00Z',
  lastLogin: '2024-12-22T07:30:00Z'
};

export default function TasksPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <MyTasks currentUser={mockCurrentUser} />
    </div>
  );
}