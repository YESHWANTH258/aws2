'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Building, Users, ClipboardList, BarChart3, 
  Plus, Calendar, AlertTriangle, CheckCircle 
} from 'lucide-react';
import { TaskAssignment } from '@/components/tasks/task-assignment';
import { TaskIdFormatGuide } from '@/components/tasks/task-id-display';
import type { Task, User } from '@/types';

// Mock data for contractor dashboard
const contractorData = {
  id: 'CON-123456-XYZ',
  name: 'BuildTech Construction',
  projects: [
    { id: 'PRJ-001', name: 'Residential Complex Phase 1', status: 'in-progress', progress: 65 },
    { id: 'PRJ-002', name: 'Commercial Plaza', status: 'planning', progress: 15 },
    { id: 'PRJ-003', name: 'Infrastructure Development', status: 'completed', progress: 100 }
  ],
  teams: {
    engineers: 8,
    workers: 24,
    totalTasks: 156,
    activeTasks: 45
  }
};

const recentTasks: Task[] = [
  {
    id: 'TSK-748291-QWER',
    title: 'Foundation Inspection - Block A',
    description: 'Structural integrity check',
    projectId: 'PRJ-001',
    status: 'in-progress',
    assignedTo: ['ENG-123456-ABC'],
    assignedBy: 'CON-123456-XYZ',
    priority: 'high',
    dueDate: '2024-12-25T00:00:00Z',
    createdAt: '2024-12-20T08:00:00Z',
    progress: 75
  },
  {
    id: 'TSK-483759-ASDF',
    title: 'Electrical Wiring - Floor 2',
    description: 'Complete electrical installation',
    projectId: 'PRJ-001',
    status: 'not-started',
    assignedTo: ['WRK-345678-GHI'],
    assignedBy: 'CON-123456-XYZ',
    priority: 'medium',
    dueDate: '2024-12-28T00:00:00Z',
    createdAt: '2024-12-21T10:30:00Z',
    progress: 0
  }
];

export default function ContractorDashboard() {
  const [selectedProject, setSelectedProject] = useState('PRJ-001');
  const [recentlyAssignedTasks, setRecentlyAssignedTasks] = useState<Task[]>(recentTasks);

  const handleTaskAssigned = (newTask: Task) => {
    setRecentlyAssignedTasks(prev => [newTask, ...prev.slice(0, 9)]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'planning': return 'bg-yellow-100 text-yellow-800';
      case 'on-hold': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in-progress': return 'text-blue-600';
      case 'not-started': return 'text-gray-600';
      case 'pending-verification': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Building className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Contractor Dashboard</h1>
                <p className="text-gray-600">{contractorData.name}</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm">
              {contractorData.id}
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{contractorData.projects.length}</p>
                  <p className="text-xs text-muted-foreground">Active Projects</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{contractorData.teams.engineers + contractorData.teams.workers}</p>
                  <p className="text-xs text-muted-foreground">Team Members</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <ClipboardList className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{contractorData.teams.activeTasks}</p>
                  <p className="text-xs text-muted-foreground">Active Tasks</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{Math.round(contractorData.projects.reduce((acc, p) => acc + p.progress, 0) / contractorData.projects.length)}%</p>
                  <p className="text-xs text-muted-foreground">Avg Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="assign-tasks" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="assign-tasks" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Assign Tasks
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Projects
            </TabsTrigger>
            <TabsTrigger value="recent-tasks" className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Recent Tasks
            </TabsTrigger>
            <TabsTrigger value="guide" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Task ID Guide
            </TabsTrigger>
          </TabsList>

          {/* Task Assignment Tab */}
          <TabsContent value="assign-tasks">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Assign New Tasks</h2>
                <p className="text-gray-600">
                  Create and assign tasks to your engineers and workers. Each task will get a unique tracking ID.
                </p>
              </div>
              <TaskAssignment onTaskAssigned={handleTaskAssigned} />
            </div>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Project Overview</h2>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Project
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contractorData.projects.map(project => (
                  <Card key={project.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status.replace('-', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <CardDescription>Project ID: {project.id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-600">Progress</span>
                            <span className="text-sm font-medium">{project.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setSelectedProject(project.id)}
                        >
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Recent Tasks Tab */}
          <TabsContent value="recent-tasks">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Recently Assigned Tasks</h2>
                <p className="text-gray-600">
                  Track the tasks you've recently assigned to your team members.
                </p>
              </div>
              
              <div className="space-y-4">
                {recentlyAssignedTasks.map(task => (
                  <Card key={task.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="font-semibold">{task.title}</h3>
                            <Badge variant="outline" className="font-mono text-xs">
                              {task.id}
                            </Badge>
                            <Badge variant="secondary" className={`text-xs ${getTaskStatusColor(task.status)}`}>
                              {task.status.replace('-', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <span className="text-gray-500">Assigned To:</span>
                              <p className="font-medium">{task.assignedTo.length} person(s)</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Priority:</span>
                              <p className="font-medium capitalize">{task.priority}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Due Date:</span>
                              <p className="font-medium">{new Date(task.dueDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Progress:</span>
                              <p className="font-medium">{task.progress}%</p>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          {task.status === 'completed' ? (
                            <CheckCircle className="h-8 w-8 text-green-600" />
                          ) : task.status === 'in-progress' ? (
                            <div className="h-8 w-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
                          ) : (
                            <Clock className="h-8 w-8 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {recentlyAssignedTasks.length === 0 && (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center">
                        <ClipboardList className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-semibold">No tasks assigned yet</h3>
                        <p className="text-gray-500">
                          Start by assigning tasks to your team members using the "Assign Tasks" tab.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Task ID Guide Tab */}
          <TabsContent value="guide">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Task ID System Guide</h2>
                <p className="text-gray-600">
                  Learn how task IDs are generated and how to use them for tracking.
                </p>
              </div>
              <TaskIdFormatGuide />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}