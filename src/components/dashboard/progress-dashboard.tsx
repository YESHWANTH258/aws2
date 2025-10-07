'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  Activity, Users, Clock, CheckCircle, AlertTriangle, 
  TrendingUp, Calendar, Camera, Wrench, HardHat, Building
} from 'lucide-react';
import type { Task, User, Project } from '@/types';

interface ProgressStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  averageTaskDuration: number;
  productivity: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

interface WorkerProductivity {
  workerId: string;
  workerName: string;
  completedTasks: number;
  averageRating: number;
  photoUploads: number;
  onTimeDelivery: number;
}

interface ProjectProgress {
  projectId: string;
  projectName: string;
  progress: number;
  tasksCompleted: number;
  totalTasks: number;
  estimatedCompletion: string;
  status: 'on-track' | 'delayed' | 'ahead';
}

interface ProgressDashboardProps {
  projects: Project[];
  tasks: Task[];
  users: User[];
  className?: string;
}

export function ProgressDashboard({ projects, tasks, users, className }: ProgressDashboardProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [workerProductivity, setWorkerProductivity] = useState<WorkerProductivity[]>([]);
  const [projectProgress, setProjectProgress] = useState<ProjectProgress[]>([]);
  
  // Calculate statistics
  useEffect(() => {
    calculateStats();
    calculateWorkerProductivity();
    calculateProjectProgress();
  }, [tasks, users, projects]);

  const calculateStats = () => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const overdueTasks = tasks.filter(t => 
      t.status !== 'completed' && new Date(t.dueDate) < new Date()
    ).length;

    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    // Mock productivity data - in real app, this would come from analytics
    const productivity = {
      daily: Math.round(completedTasks * 1.2),
      weekly: Math.round(completedTasks * 8.5),
      monthly: Math.round(completedTasks * 32)
    };

    setStats({
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      completionRate,
      averageTaskDuration: 3.5, // days
      productivity
    });
  };

  const calculateWorkerProductivity = () => {
    const workers = users.filter(u => u.role === 'worker');
    const productivity = workers.map(worker => {
      const workerTasks = tasks.filter(t => t.assignedTo === worker.name);
      const completedTasks = workerTasks.filter(t => t.status === 'completed').length;
      const withPhotos = workerTasks.filter(t => t.completionPhotoUrl).length;
      const onTime = workerTasks.filter(t => 
        t.status === 'completed' && 
        t.completedAt && 
        new Date(t.completedAt) <= new Date(t.dueDate)
      ).length;

      return {
        workerId: worker.id,
        workerName: worker.name,
        completedTasks,
        averageRating: 4.2 + Math.random() * 0.8, // Mock rating
        photoUploads: withPhotos,
        onTimeDelivery: workerTasks.length > 0 ? (onTime / workerTasks.length) * 100 : 0
      };
    });

    setWorkerProductivity(productivity.sort((a, b) => b.completedTasks - a.completedTasks));
  };

  const calculateProjectProgress = () => {
    const progress = projects.map(project => {
      const projectTasks = tasks.filter(t => t.assignedTo); // Mock project assignment
      const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
      const totalTasks = projectTasks.length;
      const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      
      // Determine status based on progress and timeline
      let status: 'on-track' | 'delayed' | 'ahead' = 'on-track';
      if (progressPercent > 80) status = 'ahead';
      else if (progressPercent < 40) status = 'delayed';

      return {
        projectId: project.id,
        projectName: project.name,
        progress: progressPercent,
        tasksCompleted: completedTasks,
        totalTasks,
        estimatedCompletion: project.endDate,
        status
      };
    });

    setProjectProgress(progress);
  };

  const refreshData = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      calculateStats();
      calculateWorkerProductivity();
      calculateProjectProgress();
      setRefreshing(false);
    }, 1000);
  };

  // Chart data
  const taskStatusData = [
    { name: 'Completed', value: stats?.completedTasks || 0, color: '#22c55e' },
    { name: 'In Progress', value: stats?.inProgressTasks || 0, color: '#3b82f6' },
    { name: 'Overdue', value: stats?.overdueTasks || 0, color: '#ef4444' },
    { name: 'Not Started', value: (stats?.totalTasks || 0) - (stats?.completedTasks || 0) - (stats?.inProgressTasks || 0) - (stats?.overdueTasks || 0), color: '#6b7280' }
  ].filter(item => item.value > 0);

  const productivityData = workerProductivity.slice(0, 5).map(w => ({
    name: w.workerName.split(' ')[0],
    completed: w.completedTasks,
    photos: w.photoUploads,
    onTime: Math.round(w.onTimeDelivery)
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ahead': return 'bg-green-500';
      case 'delayed': return 'bg-red-500';
      case 'on-track': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'contractor': return <Building className="h-4 w-4" />;
      case 'engineer': return <Wrench className="h-4 w-4" />;
      case 'worker': return <HardHat className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  if (!stats) return <div>Loading...</div>;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Project Progress Dashboard</h2>
          <p className="text-muted-foreground">Real-time construction project metrics and analytics</p>
        </div>
        <Button onClick={refreshData} disabled={refreshing}>
          <Activity className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTasks}</div>
            <Progress value={stats.completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {stats.completionRate.toFixed(1)}% completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.role === 'worker').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {users.filter(u => u.role === 'engineer').length} engineers, {users.filter(u => u.role === 'contractor').length} contractors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.overdueTasks}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalTasks > 0 ? ((stats.overdueTasks / stats.totalTasks) * 100).toFixed(1) : 0}% of total tasks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageTaskDuration} days</div>
            <p className="text-xs text-muted-foreground">
              Per task completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Status Distribution</CardTitle>
            <CardDescription>Current status of all tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {taskStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Worker Productivity */}
        <Card>
          <CardHeader>
            <CardTitle>Top Worker Performance</CardTitle>
            <CardDescription>Tasks completed and photo uploads</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#3b82f6" name="Completed Tasks" />
                <Bar dataKey="photos" fill="#22c55e" name="Photo Uploads" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Project Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Project Progress Overview</CardTitle>
          <CardDescription>Real-time progress across all active projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {projectProgress.map((project) => (
              <div key={project.projectId} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{project.projectName}</h4>
                    <Badge className={getStatusColor(project.status)}>
                      {project.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {project.tasksCompleted}/{project.totalTasks} tasks
                  </span>
                </div>
                <Progress value={project.progress} className="w-full" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{project.progress.toFixed(1)}% complete</span>
                  <span>Est. completion: {new Date(project.estimatedCompletion).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Worker Productivity Details */}
      <Card>
        <CardHeader>
          <CardTitle>Worker Productivity Metrics</CardTitle>
          <CardDescription>Detailed performance analytics for all workers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workerProductivity.map((worker, index) => (
              <div key={worker.workerId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <HardHat className="h-4 w-4" />
                    <span className="font-medium">{worker.workerName}</span>
                  </div>
                  <Badge variant={index < 3 ? 'default' : 'secondary'}>
                    #{index + 1}
                  </Badge>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-medium">{worker.completedTasks}</div>
                    <div className="text-muted-foreground">Tasks</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium">{worker.averageRating.toFixed(1)}/5</div>
                    <div className="text-muted-foreground">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium flex items-center gap-1">
                      <Camera className="h-3 w-3" />
                      {worker.photoUploads}
                    </div>
                    <div className="text-muted-foreground">Photos</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium">{worker.onTimeDelivery.toFixed(1)}%</div>
                    <div className="text-muted-foreground">On Time</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle>Live Activity Feed</CardTitle>
          <CardDescription>Recent project activities and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Mock recent activities */}
            {[
              { user: 'John Smith', action: 'completed task', item: 'Foundation Pouring - Section A', time: '2 minutes ago', type: 'completion' },
              { user: 'Alice Johnson', action: 'uploaded photo proof for', item: 'Electrical Wiring - Room 101', time: '15 minutes ago', type: 'photo' },
              { user: 'Bob Wilson', action: 'started work on', item: 'Safety Railing Installation', time: '1 hour ago', type: 'start' },
              { user: 'Sarah Davis', action: 'reported issue with', item: 'Perimeter Wall Construction', time: '2 hours ago', type: 'issue' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-2 hover:bg-muted rounded">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'completion' ? 'bg-green-500' :
                  activity.type === 'photo' ? 'bg-blue-500' :
                  activity.type === 'start' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm">
                    <span className="font-medium">{activity.user}</span> {activity.action} 
                    <span className="font-medium"> {activity.item}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}