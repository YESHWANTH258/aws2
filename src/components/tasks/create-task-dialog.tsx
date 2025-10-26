'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { createTask } from '@/app/tasks/actions';
import { useToast } from '@/hooks/use-toast';
import type { Task, UserRole, MaterialAllocation } from '@/types';

interface CreateTaskDialogProps {
  onTaskCreated?: (task: Task) => void;
}

export function CreateTaskDialog({ onTaskCreated }: CreateTaskDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dueDate, setDueDate] = useState<Date>();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    taskId: '',
    title: '',
    description: '',
    assignedTo: '',
    assigneeRole: '' as UserRole | '',
    sitePlanZone: '',
  });

  const [materials, setMaterials] = useState<MaterialAllocation[]>([]);
  const [newMaterial, setNewMaterial] = useState({
    materialName: '',
    needed: 0,
    allocated: 0,
    unit: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const taskData = {
        ...formData,
        status: 'not-started' as const,
        dueDate: dueDate?.toISOString(),
        assigneeRole: formData.assigneeRole as UserRole,
        materials: materials,
      };

      const newTask = await createTask(taskData);
      
      toast({
        title: "Task Created",
        description: `Task "${newTask.title}" has been created successfully.`,
      });

      setOpen(false);
      setFormData({
        taskId: '',
        title: '',
        description: '',
        assignedTo: '',
        assigneeRole: '',
        sitePlanZone: '',
      });
      setMaterials([]);
      setDueDate(undefined);

      if (onTaskCreated) {
        onTaskCreated(newTask);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>
            Create a new construction task and assign it to a team member.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid gap-2">
              <Label htmlFor="taskId">Task ID</Label>
              <Input
                id="taskId"
                value={formData.taskId}
                onChange={(e) => setFormData({ ...formData, taskId: e.target.value })}
                placeholder="e.g., TSK-001"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter task description"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="assignedTo">Assigned To</Label>
              <Input
                id="assignedTo"
                value={formData.assignedTo}
                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                placeholder="Enter assignee name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="assigneeRole">Assignee Role</Label>
              <Select value={formData.assigneeRole} onValueChange={(value) => setFormData({ ...formData, assigneeRole: value as UserRole })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engineer">Engineer</SelectItem>
                  <SelectItem value="contractor">Contractor</SelectItem>
                  <SelectItem value="worker">Worker</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sitePlanZone">Site Plan Zone</Label>
              <Input
                id="sitePlanZone"
                value={formData.sitePlanZone}
                onChange={(e) => setFormData({ ...formData, sitePlanZone: e.target.value })}
                placeholder="Enter zone identifier"
              />
            </div>
            <div className="grid gap-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dueDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            {/* Materials Section */}
            <div className="grid gap-2">
              <Label className="text-base font-semibold">Materials Required</Label>
              <div className="space-y-2">
                {materials.map((mat, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 border rounded">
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
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
