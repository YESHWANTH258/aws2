'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, Filter, RefreshCcw, User, Calendar, 
  CheckCircle, Clock, Play, AlertTriangle,
  Layers, TrendingUp
} from 'lucide-react';
import type { Task, TaskStatus, User as UserType } from '@/types';
import { TaskStatusUpdate } from './task-status-update';
// import { taskService } from '@/lib/task-service'; // Uncomment when ready to use API

interface MyTasksProps {
  currentUser: UserType;
  className?: string;
}

// Mock data - replace with actual API calls
const mockTasks: Task[] = [
  {
    id: 'TSK001',
    title: 'Foundation Concrete Pour - Zone A',
    description: 'Pour concrete for the foundation in Zone A. Ensure proper curing and quality checks.',
    projectId: 'PRJ001',
    assignedTo: ['WRK001', 'WRK002'],
    assignedBy: 'ENG001',
    status: 'in-progress',
    priority: 'high',
    dueDate: '2024-12-25',
    createdAt: '2024-12-20',
    sitePlanZone: 'Zone A',
    estimatedHours: 8,
    materialRequirements: ['concrete', 'rebar']
  },
  {
    id: 'TSK002',
    title: 'Interior Wall Framing',
    description: 'Frame interior walls according to architectural drawings.',
    projectId: 'PRJ001',
    assignedTo: ['WRK003'],
    assignedBy: 'ENG001',
    status: 'not-started',
    priority: 'medium',
    dueDate: '2024-12-26',
    createdAt: '2024-12-20',
    sitePlanZone: 'Zone B',
    estimatedHours: 6
  },
  {
    id: 'TSK003',
    title: 'Electrical Rough-in',
    description: 'Install electrical conduits and wiring for first floor.',
    projectId: 'PRJ001',
    assignedTo: ['WRK001'],
    assignedBy: 'ENG002',
    status: 'completed',
    priority: 'high',
    dueDate: '2024-12-24',
    createdAt: '2024-12-18',
    completedAt: '2024-12-23',
    sitePlanZone: 'Zone A',
    estimatedHours: 10
  }
];

export function MyTasks({ currentUser, className }: MyTasksProps) {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(mockTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Filter tasks assigned to current user - using useMemo to prevent infinite loops
  const myTasks = useMemo(() => 
    tasks.filter(task => 
      task.assignedTo.includes(currentUser.id) || 
      (currentUser.role === 'engineer' && task.assignedBy === currentUser.id)
    ), [tasks, currentUser.id, currentUser.role]
  );

  useEffect(() => {
    let filtered = myTasks;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    setFilteredTasks(filtered);
  }, [searchQuery, statusFilter, myTasks]);

  const handleStatusUpdate = async (
    taskId: string, 
    newStatus: TaskStatus, 
    progress?: number, 
    notes?: string
  ) => {
    try {
      setIsLoading(true);
      
      // Optimistically update local state first
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === taskId 
            ? { 
                ...task, 
                status: newStatus, 
                progress: progress,
                comments: notes || task.comments,
                completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined
              }
            : task
        )
      );

      // Make actual API call
      // await taskService.updateTaskStatus(
      //   taskId, 
      //   { status: newStatus, progress, notes },
      //   currentUser.id
      // );
      
      // For demo purposes, simulate API call
      console.log('Updating task:', { taskId, newStatus, progress, notes });
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.error('Failed to update task:', error);
      
      // Revert optimistic update on error
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === taskId 
            ? { ...task, status: task.status } // Revert to original status
            : task
        )
      );
      
      toast({
        title: "Update Failed",
        description: "Failed to update task status. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTasks = async () => {
    setIsLoading(true);
    try {
      // Simulate API call to refresh tasks
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Tasks Refreshed",
        description: "Task list has been updated with latest changes.",
        variant: "default"
      });
    } catch (error) {
      console.error('Failed to refresh tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusCounts = () => {
    return {
      all: myTasks.length,
      'not-started': myTasks.filter(t => t.status === 'not-started').length,
      'in-progress': myTasks.filter(t => t.status === 'in-progress').length,
      'pending-verification': myTasks.filter(t => t.status === 'pending-verification').length,
      'completed': myTasks.filter(t => t.status === 'completed').length
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Tasks</h1>
          <p className="text-muted-foreground">
            Manage and update your assigned tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {currentUser.role === 'engineer' ? 'Engineer' : 'Worker'}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshTasks}
            disabled={isLoading}
          >
            <RefreshCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{statusCounts.all}</p>
                <p className="text-xs text-muted-foreground">Total Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-2xl font-bold">{statusCounts['not-started']}</p>
                <p className="text-xs text-muted-foreground">Not Started</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Play className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{statusCounts['in-progress']}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">{statusCounts['pending-verification']}</p>
                <p className="text-xs text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{statusCounts.completed}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks by title, description, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                All ({statusCounts.all})
              </Button>
              <Button
                variant={statusFilter === 'not-started' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('not-started')}
              >
                Not Started ({statusCounts['not-started']})
              </Button>
              <Button
                variant={statusFilter === 'in-progress' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('in-progress')}
              >
                In Progress ({statusCounts['in-progress']})
              </Button>
              <Button
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('completed')}
              >
                Completed ({statusCounts.completed})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No tasks found</h3>
                <p className="text-muted-foreground">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your filters or search query.' 
                    : 'You have no assigned tasks at the moment.'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <TaskStatusUpdate
              key={task.id}
              task={task}
              currentUserId={currentUser.id}
              currentUserRole={currentUser.role as 'engineer' | 'worker'}
              onStatusUpdate={handleStatusUpdate}
            />
          ))
        )}
      </div>
    </div>
  );
}