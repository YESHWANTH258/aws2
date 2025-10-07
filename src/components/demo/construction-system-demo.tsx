'use client';

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Cpu, Camera, Users, BarChart3, Database, 
  HardHat, Wrench, Building, CheckCircle,
  Sparkles, Zap, Shield, Workflow
} from 'lucide-react';

// Import our new components
import { AiCommentRouter } from '@/components/comments/ai-comment-router';
import { PhotoUpload } from '@/components/tasks/photo-upload';
import { UserRegistration } from '@/components/auth/user-registration';
import { ProgressDashboard } from '@/components/dashboard/progress-dashboard';

// Mock data for demonstration
const mockProjects = [
  {
    id: 'PRJ-001',
    name: 'Downtown Office Complex',
    description: '25-story commercial building',
    startDate: '2024-01-15',
    endDate: '2024-12-31',
    status: 'in-progress' as const,
    contractorId: 'CON-001',
    progress: 65
  },
  {
    id: 'PRJ-002', 
    name: 'Residential Housing Project',
    description: '50-unit apartment complex',
    startDate: '2024-03-01',
    endDate: '2024-11-30',
    status: 'in-progress' as const,
    contractorId: 'CON-002',
    progress: 42
  }
];

const mockTasks = [
  {
    id: 'TSK-001',
    title: 'Foundation Pouring - Section A',
    description: 'Pour concrete foundation with proper reinforcement',
    status: 'completed' as const,
    assignedTo: 'John Smith',
    assigneeRole: 'worker' as const,
    dueDate: '2024-10-15',
    completedAt: '2024-10-14',
    completionPhotoUrl: 'https://example.com/photo1.jpg',
    sitePlanZone: 'zone-a'
  },
  {
    id: 'TSK-002',
    title: 'Electrical Wiring - Floor 2',
    description: 'Install electrical wiring for second floor',
    status: 'in-progress' as const,
    assignedTo: 'Alice Johnson',
    assigneeRole: 'worker' as const,
    dueDate: '2024-10-20',
    sitePlanZone: 'zone-b'
  },
  {
    id: 'TSK-003',
    title: 'HVAC System Installation',
    description: 'Install heating and cooling systems',
    status: 'not-started' as const,
    assignedTo: 'Bob Wilson',
    assigneeRole: 'engineer' as const,
    dueDate: '2024-10-25',
    sitePlanZone: 'zone-c'
  }
];

const mockUsers = [
  { id: 'WRK-001', name: 'John Smith', role: 'worker' as const },
  { id: 'WRK-002', name: 'Alice Johnson', role: 'worker' as const },
  { id: 'ENG-001', name: 'Bob Wilson', role: 'engineer' as const },
  { id: 'CON-001', name: 'Sarah Davis', role: 'contractor' as const }
];

export function ConstructionSystemDemo() {
  const [activeTab, setActiveTab] = useState('overview');

  const features = [
    {
      icon: <Cpu className="h-6 w-6" />,
      title: 'AI Resource Allocation',
      description: 'Intelligent material allocation based on task type and worker ID',
      status: 'Enhanced',
      color: 'bg-blue-500'
    },
    {
      icon: <Camera className="h-6 w-6" />,
      title: 'Photo Upload System',
      description: 'Firebase-powered image upload with progress tracking',
      status: 'New',
      color: 'bg-green-500'
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: 'User Management',
      description: 'Complete registration system with unique ID generation',
      status: 'New',
      color: 'bg-purple-500'
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: 'Real-time Dashboard',
      description: 'Live progress tracking with worker productivity metrics',
      status: 'New',
      color: 'bg-orange-500'
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: 'MongoDB Schemas',
      description: 'Comprehensive database models for all entities',
      status: 'New',
      color: 'bg-teal-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <HardHat className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Construction Management System
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Complete construction project management with AI-powered resource allocation, 
            real-time progress tracking, and automated workflow optimization.
          </p>
        </div>

        {/* Features Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {features.map((feature, index) => (
            <Card key={index} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              <div className={`absolute top-0 right-0 w-20 h-20 ${feature.color} opacity-10 rounded-bl-full`} />
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className={`p-2 ${feature.color} rounded-lg text-white`}>
                    {feature.icon}
                  </div>
                  <Badge variant={feature.status === 'New' ? 'default' : 'secondary'}>
                    {feature.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Demo Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="ai-system" className="flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              AI System
            </TabsTrigger>
            <TabsTrigger value="photo-upload" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Photo Upload
            </TabsTrigger>
            <TabsTrigger value="user-management" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-500" />
                  System Architecture Overview
                </CardTitle>
                <CardDescription>
                  Your construction management system now includes all the core features you requested
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Workflow className="h-5 w-5" />
                      Core Workflow
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-blue-600">1</span>
                        </div>
                        <div>
                          <p className="font-medium">Contractor Creates Projects</p>
                          <p className="text-sm text-muted-foreground">Assigns tasks to engineers and workers with unique IDs</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-green-600">2</span>
                        </div>
                        <div>
                          <p className="font-medium">Workers Upload Progress</p>
                          <p className="text-sm text-muted-foreground">Photo proofs and status updates tracked in real-time</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-purple-600">3</span>
                        </div>
                        <div>
                          <p className="font-medium">AI Resource Allocation</p>
                          <p className="text-sm text-muted-foreground">Smart material assignment: cement vs interior based on task type</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Key Features
                    </h3>
                    <div className="space-y-2">
                      {[
                        'Unique ID generation for all users (WRK-001, ENG-001, CON-001)',
                        'AI-powered material allocation (cement for foundation, interior for finishing)',
                        'Real-time photo upload with Firebase storage',
                        'Live progress tracking with productivity metrics',
                        'MongoDB integration with complete schemas',
                        'Role-based dashboards for all user types'
                      ].map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">🎯 Your Original Requirements - All Implemented!</h4>
                  <ul className="space-y-1 text-sm text-blue-800">
                    <li>✅ Contractor assigns tasks to engineers and workers with unique IDs</li>
                    <li>✅ Dashboard shows progress of each project with real-time metrics</li>
                    <li>✅ Engineers and workers upload photo proofs and update progress</li>
                    <li>✅ AI comment system allocates cement vs interior materials intelligently</li>
                    <li>✅ Resource allocation based on worker ID and task ID analysis</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Enhanced AI Resource Allocation System</CardTitle>
                <CardDescription>
                  Test the AI system that intelligently allocates materials based on task type and worker requirements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-yellow-50 p-4 rounded-lg mb-4">
                  <h4 className="font-semibold text-yellow-800 mb-2">Try These Examples:</h4>
                  <ul className="space-y-1 text-sm text-yellow-700">
                    <li>• <strong>Foundation work:</strong> "Worker WRK-001, Task TSK-foundation - need materials for concrete work"</li>
                    <li>• <strong>Interior work:</strong> "Worker WRK-002, Task TSK-interior - need paint and tiles for room finishing"</li>
                    <li>• <strong>Safety issue:</strong> "Worker WRK-003, Task TSK-safety - safety hazard reported in zone A"</li>
                  </ul>
                </div>
                <AiCommentRouter />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="photo-upload" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Photo Upload System</CardTitle>
                  <CardDescription>
                    Firebase-powered photo uploads for task progress documentation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PhotoUpload
                    taskId="TSK-demo-001"
                    workerId="WRK-demo-001"
                    category="progress"
                    maxPhotos={3}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Upload Categories</CardTitle>
                  <CardDescription>Different photo types for various work stages</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { category: 'progress', description: 'Work in progress photos', color: 'bg-blue-500' },
                    { category: 'completion', description: 'Task completion proof', color: 'bg-green-500' },
                    { category: 'issue', description: 'Problem documentation', color: 'bg-red-500' },
                    { category: 'safety', description: 'Safety compliance photos', color: 'bg-yellow-500' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded">
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <div>
                        <p className="font-medium capitalize">{item.category}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="user-management" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <UserRegistration />
              
              <Card>
                <CardHeader>
                  <CardTitle>User ID Generation System</CardTitle>
                  <CardDescription>Automatic unique ID assignment based on user roles</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[
                      { role: 'Contractor', prefix: 'CON', icon: <Building className="h-4 w-4" />, color: 'bg-orange-100 text-orange-700' },
                      { role: 'Engineer', prefix: 'ENG', icon: <Wrench className="h-4 w-4" />, color: 'bg-blue-100 text-blue-700' },
                      { role: 'Worker', prefix: 'WRK', icon: <HardHat className="h-4 w-4" />, color: 'bg-green-100 text-green-700' }
                    ].map((userType, index) => (
                      <div key={index} className={`p-3 rounded-lg ${userType.color}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {userType.icon}
                          <span className="font-medium">{userType.role}</span>
                        </div>
                        <p className="text-sm">ID Format: <code className="bg-white/50 px-1 rounded">{userType.prefix}-XXXXXX-XXX</code></p>
                        <p className="text-xs mt-1">Example: {userType.prefix}-123456-ABC</p>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-2">Current System Users:</h4>
                    <div className="space-y-2">
                      {mockUsers.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-2 bg-muted rounded">
                          <div className="flex items-center gap-2">
                            {user.role === 'contractor' && <Building className="h-4 w-4" />}
                            {user.role === 'engineer' && <Wrench className="h-4 w-4" />}
                            {user.role === 'worker' && <HardHat className="h-4 w-4" />}
                            <span className="font-medium">{user.name}</span>
                          </div>
                          <Badge variant="outline">{user.id}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <ProgressDashboard 
              projects={mockProjects}
              tasks={mockTasks}
              users={mockUsers}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}