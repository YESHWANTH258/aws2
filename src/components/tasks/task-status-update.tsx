'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { 
  Play, Pause, CheckCircle, Clock, Camera, 
  AlertTriangle, MessageSquare, User 
} from 'lucide-react';
import type { Task, TaskStatus } from '@/types';
import { PhotoUpload } from '@/components/tasks/photo-upload';
import { TaskComments } from '@/components/tasks/task-comments';

interface TaskStatusUpdateProps {
  task: Task;
  currentUserId: string;
  currentUserRole: 'engineer' | 'worker';
  onStatusUpdate?: (taskId: string, newStatus: TaskStatus, progress?: number, notes?: string) => void;
  className?: string;
}

export function TaskStatusUpdate({ 
  task, 
  currentUserId, 
  currentUserRole,
  onStatusUpdate,
  className 
}: TaskStatusUpdateProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [progressValue, setProgressValue] = useState(getProgressFromStatus(task.status));
  const [notes, setNotes] = useState('');
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const { toast } = useToast();

  function getProgressFromStatus(status: TaskStatus): number {
    switch (status) {
      case 'not-started': return 0;
      case 'in-progress': return 50;
      case 'pending-verification': return 90;
      case 'completed': return 100;
      default: return 0;
    }
  }

  function getStatusFromProgress(progress: number): TaskStatus {
    if (progress === 0) return 'not-started';
    if (progress >= 100) return 'completed';
    if (progress >= 90) return 'pending-verification';
    return 'in-progress';
  }

  const handleStatusUpdate = async (newStatus: TaskStatus) => {
    setIsUpdating(true);
    
    try {
      const newProgress = getProgressFromStatus(newStatus);
      setProgressValue(newProgress);
      
      // Call the callback
      onStatusUpdate?.(task.id, newStatus, newProgress, notes);
      
      toast({
        title: "Task Updated",
        description: `Task ${task.id} status changed to ${newStatus}`,
        variant: "default"
      });

      // Clear notes after update
      setNotes('');
      
    } catch (error) {
      console.error('Status update error:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update task status",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleProgressUpdate = (newProgress: number) => {
    const newStatus = getStatusFromProgress(newProgress);
    setProgressValue(newProgress);
    onStatusUpdate?.(task.id, newStatus, newProgress, notes);
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'not-started': return 'bg-gray-500';
      case 'in-progress': return 'bg-blue-500';
      case 'pending-verification': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-green-500 bg-green-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const canUpdateTask = task.assignedTo.includes(currentUserId) || 
                       currentUserRole === 'engineer';

  return (
    <Card className={`${className} ${getPriorityColor(task.priority)}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span>{task.title}</span>
              <Badge className={getStatusColor(task.status)}>
                {task.status.replace('-', ' ').toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription>{task.description}</CardDescription>
          </div>
          <Badge variant="outline">{task.id}</Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Task Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span><strong>Assigned to:</strong> {task.assignedTo}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span><strong>Due:</strong> {new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="space-y-2">
            {task.sitePlanZone && (
              <div><strong>Zone:</strong> {task.sitePlanZone}</div>
            )}
            {task.estimatedHours && (
              <div><strong>Estimated:</strong> {task.estimatedHours}h</div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Progress</Label>
            <span className="text-sm font-medium">{progressValue}%</span>
          </div>
          <Progress value={progressValue} className="w-full" />
        </div>

        {/* Status Update Buttons */}
        {canUpdateTask && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={task.status === 'not-started' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleStatusUpdate('not-started')}
                disabled={isUpdating}
              >
                <Clock className="h-4 w-4 mr-1" />
                Not Started
              </Button>
              <Button
                variant={task.status === 'in-progress' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleStatusUpdate('in-progress')}
                disabled={isUpdating}
              >
                <Play className="h-4 w-4 mr-1" />
                In Progress
              </Button>
              <Button
                variant={task.status === 'pending-verification' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleStatusUpdate('pending-verification')}
                disabled={isUpdating}
              >
                <AlertTriangle className="h-4 w-4 mr-1" />
                Pending Review
              </Button>
              <Button
                variant={task.status === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleStatusUpdate('completed')}
                disabled={isUpdating}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Completed
              </Button>
            </div>

            {/* Progress Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Update Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about your progress..."
                rows={2}
              />
            </div>

            {/* Photo Upload */}
            <div className="space-y-2">
              <Button
                variant="outline"
                onClick={() => setShowPhotoUpload(!showPhotoUpload)}
                className="w-full"
              >
                <Camera className="h-4 w-4 mr-2" />
                {showPhotoUpload ? 'Hide' : 'Upload'} Progress Photos
              </Button>
              
              {showPhotoUpload && (
                <PhotoUpload
                  taskId={task.id}
                  workerId={currentUserId}
                  category="progress"
                  maxPhotos={3}
                />
              )}
            </div>
          </div>
        )}

        {/* Read-only view for non-assigned users */}
        {!canUpdateTask && (
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              You can view this task but cannot update its status.
            </p>
          </div>
        )}

        {/* Task Completion Info */}
        {task.completedAt && (
          <div className="bg-green-50 p-3 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-4 w-4" />
              <strong>Completed on:</strong> {new Date(task.completedAt).toLocaleString()}
            </div>
            {task.comments && (
              <p className="text-sm text-green-700 mt-1">{task.comments}</p>
            )}
          </div>
        )}

        {/* Task Comments and Issues */}
        <div className="pt-4 border-t">
          <TaskComments 
            taskId={task.id} 
            currentUser={{
              id: currentUserId,
              name: 'Current User', // In real app, this would come from user context
              role: currentUserRole === 'engineer' ? 'engineer' : 'worker'
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}