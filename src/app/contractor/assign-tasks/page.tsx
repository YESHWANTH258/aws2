'use client';

import React from 'react';
import { TaskAssignment } from '@/components/tasks/task-assignment';
import type { Task } from '@/types';

export default function AssignTasksPage() {
  const handleTaskAssigned = (task: Task) => {
    console.log('Task assigned:', task);
    // In a real app, this would update the global state, 
    // send notifications to assigned users, etc.
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Task Assignment</h1>
        <p className="text-muted-foreground">
          Assign tasks to your engineers and workers to keep the project on track
        </p>
      </div>
      
      <TaskAssignment onTaskAssigned={handleTaskAssigned} />
    </div>
  );
}