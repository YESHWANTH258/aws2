'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Settings, CheckCircle2, Clock, AlertCircle, Circle } from 'lucide-react';
import { updateTaskStatus } from '@/app/tasks/actions';
import { useToast } from '@/hooks/use-toast';
import type { Task } from '@/types';

interface TaskManagementDialogProps {
  tasks: Task[];
  onTaskUpdated?: (task: Task) => void;
}

const statusIcons = {
  'not-started': <AlertCircle className="h-4 w-4 text-red-500" />,
  'in-progress': <Clock className="h-4 w-4 text-blue-500" />,
  'completed': <CheckCircle2 className="h-4 w-4 text-green-500" />,
  'pending-verification': <Circle className="h-4 w-4 text-yellow-500" />,
};

const statusColors: Record<Task['status'], string> = {
  'not-started': 'bg-red-100 text-red-800 border-red-300',
  'in-progress': 'bg-blue-100 text-blue-800 border-blue-300',
  'completed': 'bg-green-100 text-green-800 border-green-300',
  'pending-verification': 'bg-yellow-100 text-yellow-800 border-yellow-300',
};

export function TaskManagementDialog({ tasks, onTaskUpdated }: TaskManagementDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newStatus, setNewStatus] = useState<Task['status']>('not-started');
  const { toast } = useToast();

  const handleStatusUpdate = async () => {
    if (!selectedTask) return;

    setLoading(true);
    try {
      const updatedTask = await updateTaskStatus(selectedTask.id, newStatus);
      
      toast({
        title: "Task Updated",
        description: `Task "${selectedTask.title}" status updated to ${newStatus.replace('-', ' ')}.`,
      });

      if (onTaskUpdated && updatedTask) {
        onTaskUpdated(updatedTask);
      }

      setSelectedTask(null);
      setNewStatus('not-started');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update task status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Settings className="mr-2 h-4 w-4" />
          Manage Tasks
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Task Management</DialogTitle>
          <DialogDescription>
            Update task statuses and manage your construction tasks.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No tasks available.</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedTask?.id === task.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => {
                    setSelectedTask(task);
                    setNewStatus(task.status);
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium">{task.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                      {task.assignedTo && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Assigned to: {task.assignedTo} ({task.assigneeRole})
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className={`${statusColors[task.status]} ml-2`}>
                      {statusIcons[task.status]}
                      <span className="ml-1">{task.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedTask && (
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Update Status for: {selectedTask.title}</h4>
            <div className="flex gap-3">
              <Select value={newStatus} onValueChange={(value) => setNewStatus(value as Task['status'])}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not-started">Not Started</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending-verification">Pending Verification</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleStatusUpdate} disabled={loading || newStatus === selectedTask.status}>
                {loading ? "Updating..." : "Update"}
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
