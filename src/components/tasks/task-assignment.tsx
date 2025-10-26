'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { generateTaskId } from '@/lib/id-generators';
import { Plus, Users, Calendar, CheckCircle, Package, Trash2 } from 'lucide-react';
import type { Task, User, UserRole, MaterialAllocation, SitePlan } from '@/types';
import { getSitePlans } from '@/app/site-plans/actions';

interface TaskAssignmentProps {
  onTaskAssigned?: (task: Task) => void;
  className?: string;
}

// Mock users with real IDs - in real app, this would come from database
const mockUsers: User[] = [
  { 
    id: 'ENG-123456-ABC', 
    name: 'Sarah Johnson', 
    email: 'sarah.johnson@construction.com',
    role: 'engineer',
    specialization: 'Structural Engineering',
    isActive: true,
    createdAt: '2024-01-15T08:00:00Z'
  },
  { 
    id: 'ENG-789012-DEF', 
    name: 'Mike Chen', 
    email: 'mike.chen@construction.com',
    role: 'engineer',
    specialization: 'Civil Engineering',
    isActive: true,
    createdAt: '2024-01-20T08:00:00Z'
  },
  { 
    id: 'WRK-345678-GHI', 
    name: 'John Martinez', 
    email: 'john.martinez@construction.com',
    role: 'worker',
    specialization: 'Concrete Work',
    isActive: true,
    createdAt: '2024-02-01T08:00:00Z'
  },
  { 
    id: 'WRK-901234-JKL', 
    name: 'Lisa Thompson', 
    email: 'lisa.thompson@construction.com',
    role: 'worker',
    specialization: 'Interior Finishing',
    isActive: true,
    createdAt: '2024-02-05T08:00:00Z'
  },
  { 
    id: 'WRK-567890-MNO', 
    name: 'David Wilson', 
    email: 'david.wilson@construction.com',
    role: 'worker',
    specialization: 'Electrical Work',
    isActive: true,
    createdAt: '2024-02-10T08:00:00Z'
  },
  { 
    id: 'WRK-234567-PQR', 
    name: 'Emily Davis', 
    email: 'emily.davis@construction.com',
    role: 'worker',
    specialization: 'Plumbing',
    isActive: true,
    createdAt: '2024-02-15T08:00:00Z'
  },
];

export function TaskAssignment({ onTaskAssigned, className }: TaskAssignmentProps) {
  const [title, setTitle] = useState('');
  const [taskId, setTaskId] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [selectedSitePlan, setSelectedSitePlan] = useState('');
  const [sitePlanZone, setSitePlanZone] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [sitePlans, setSitePlans] = useState<SitePlan[]>([]);
  const [materials, setMaterials] = useState<MaterialAllocation[]>([]);
  const [newMaterial, setNewMaterial] = useState<MaterialAllocation>({
    materialName: '',
    needed: 0,
    allocated: 0,
    unit: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    // Fetch site plans
    getSitePlans().then(setSitePlans).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!title || !description || assignedTo.length === 0 || !dueDate) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields and assign to at least one person",
          variant: "destructive"
        });
        return;
      }

      // Generate unique task ID
      const taskId = generateTaskId();
      console.log('Generated Task ID:', taskId);

      const generatedId = generateTaskId();
      
      const newTask: Task = {
        id: generatedId,
        taskId: taskId || generatedId,
        title,
        description,
        projectId: 'PRJ-001', // In real app, this would be dynamic
        status: 'not-started',
        assignedTo: assignedTo,
        assignedBy: 'CON-123456-XYZ', // Current contractor ID
        priority: priority,
        dueDate: new Date(dueDate).toISOString(),
        createdAt: new Date().toISOString(),
        sitePlanZone: selectedSitePlan || sitePlanZone || 'general-area',
        estimatedHours: estimatedHours ? parseInt(estimatedHours) : undefined,
        progress: 0,
        materials: materials.length > 0 ? materials : undefined,
      };

      // In real app, this would save to database
      console.log('Task assigned:', newTask);
      
      // Add to recent tasks list
      setRecentTasks(prev => [newTask, ...prev.slice(0, 4)]);
      
      // Call callback
      onTaskAssigned?.(newTask);

      // Reset form
      setTitle('');
      setTaskId('');
      setDescription('');
      setAssignedTo([]);
      setDueDate('');
      setPriority('medium');
      setSelectedSitePlan('');
      setSitePlanZone('');
      setEstimatedHours('');
      setMaterials([]);
      setNewMaterial({ materialName: '', needed: 0, allocated: 0, unit: '' });

      const assignedUsers = mockUsers.filter(u => assignedTo.includes(u.id));
      const assignedNames = assignedUsers.map(u => u.name).join(', ');
      
      toast({
        title: "Task Assigned Successfully!",
        description: `Task ${taskId} assigned to ${assignedNames}`,
        variant: "default"
      });
      
      // Show the generated task ID prominently
      console.log('✅ New Task Created:', {
        id: taskId,
        title: newTask.title,
        assignedTo: assignedNames,
        dueDate: new Date(newTask.dueDate).toLocaleDateString()
      });

    } catch (error) {
      console.error('Task assignment error:', error);
      toast({
        title: "Assignment Failed",
        description: "Failed to assign task. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'engineer': return 'bg-blue-100 text-blue-800';
      case 'worker': return 'bg-green-100 text-green-800';
      case 'contractor': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Task Assignment Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Assign New Task
          </CardTitle>
          <CardDescription>
            Assign tasks to engineers and workers with unique tracking IDs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Task Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="taskId">Task ID (Optional)</Label>
                <Input
                  id="taskId"
                  value={taskId}
                  onChange={(e) => setTaskId(e.target.value)}
                  placeholder="e.g., TSK-001 (auto-generated if empty)"
                />
              </div>
              <div>
                <Label htmlFor="due-date">Due Date *</Label>
                <Input
                  id="due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="title">Task Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Foundation Pouring - Section A"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Task Description *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed description of the task requirements..."
                rows={3}
                required
              />
            </div>

            {/* Assignment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Assign To * (Select one or more)</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 p-4 border rounded-lg max-h-48 overflow-y-auto">
                  {mockUsers.map((user) => {
                    const isSelected = assignedTo.includes(user.id);
                    return (
                      <div key={user.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={user.id}
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setAssignedTo(prev => [...prev, user.id]);
                            } else {
                              setAssignedTo(prev => prev.filter(id => id !== user.id));
                            }
                          }}
                        />
                        <label htmlFor={user.id} className="flex-1 cursor-pointer">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <Badge className={getRoleColor(user.role)} variant="secondary">
                                  {user.role.toUpperCase()}
                                </Badge>
                                <span className="text-sm font-medium">{user.name}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {user.specialization} • {user.id}
                              </p>
                            </div>
                          </div>
                        </label>
                      </div>
                    );
                  })}
                </div>
                {assignedTo.length > 0 && (
                  <p className="text-sm text-blue-600 mt-2">
                    {assignedTo.length} person(s) selected
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select onValueChange={(value) => setPriority(value as 'high' | 'medium' | 'low')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="low">Low Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="site-plan">Site Plan</Label>
                <Select value={selectedSitePlan} onValueChange={setSelectedSitePlan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a site plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {sitePlans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="site-zone">Site Plan Zone</Label>
                <Input
                  id="site-zone"
                  value={sitePlanZone}
                  onChange={(e) => setSitePlanZone(e.target.value)}
                  placeholder="e.g., Zone-A, Floor-2-East"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="estimated-hours">Estimated Hours</Label>
                <Input
                  id="estimated-hours"
                  type="number"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  placeholder="e.g., 8"
                  min="1"
                />
              </div>
            </div>

            {/* Material Allocation */}
            <div className="border-t pt-4">
              <Label className="text-base font-semibold flex items-center gap-2 mb-3">
                <Package className="h-4 w-4" />
                Material Allocation
              </Label>
              <div className="space-y-3">
                {materials.map((mat, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-3 border rounded-lg">
                    <div className="flex-1 text-sm">
                      <span className="font-medium">{mat.materialName}</span>: {mat.needed} {mat.unit} needed, {mat.allocated} allocated
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setMaterials(materials.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="grid grid-cols-4 gap-2">
                  <Input
                    placeholder="Material name"
                    value={newMaterial.materialName}
                    onChange={(e) => setNewMaterial({ ...newMaterial, materialName: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Needed"
                    value={newMaterial.needed || ''}
                    onChange={(e) => setNewMaterial({ ...newMaterial, needed: parseFloat(e.target.value) || 0 })}
                  />
                  <Input
                    type="number"
                    placeholder="Allocated"
                    value={newMaterial.allocated || ''}
                    onChange={(e) => setNewMaterial({ ...newMaterial, allocated: parseFloat(e.target.value) || 0 })}
                  />
                  <Input
                    placeholder="Unit"
                    value={newMaterial.unit}
                    onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (newMaterial.materialName && newMaterial.unit) {
                      setMaterials([...materials, newMaterial]);
                      setNewMaterial({ materialName: '', needed: 0, allocated: 0, unit: '' });
                    }
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Material
                </Button>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Assigning Task...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Assign Task
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recent Assignments */}
      {recentTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Recent Task Assignments
            </CardTitle>
            <CardDescription>
              Latest tasks assigned to your team members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{task.title}</h4>
                      <Badge className={getPriorityColor(task.priority || 'medium')}>
                        {task.priority || 'medium'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Assigned to: <strong>
                        {Array.isArray(task.assignedTo) 
                          ? mockUsers.filter(u => task.assignedTo.includes(u.id)).map(u => u.name).join(', ')
                          : task.assignedTo
                        }
                      </strong> 
                      {task.estimatedHours && ` • ${task.estimatedHours}h estimated`}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{task.id}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Team Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Available Team Members
          </CardTitle>
          <CardDescription>
            Engineers and workers you can assign tasks to
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mockUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className={getRoleColor(user.role)}>
                    {user.role.toUpperCase()}
                  </Badge>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.id}</p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Available
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}