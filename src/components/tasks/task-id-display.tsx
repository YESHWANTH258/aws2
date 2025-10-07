'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy, Hash, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TaskIdDisplayProps {
  taskId: string;
  taskTitle: string;
  assignedTo: string[];
  createdAt: string;
  dueDate: string;
  priority?: 'high' | 'medium' | 'low';
  className?: string;
}

export function TaskIdDisplay({
  taskId,
  taskTitle,
  assignedTo,
  createdAt,
  dueDate,
  priority = 'medium',
  className
}: TaskIdDisplayProps) {
  const { toast } = useToast();

  const copyTaskId = () => {
    navigator.clipboard.writeText(taskId);
    toast({
      title: "Task ID Copied",
      description: `Task ID ${taskId} copied to clipboard`,
      variant: "default"
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <Card className={`${className} border-green-200 bg-green-50`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <CheckCircle className="h-5 w-5" />
          Task Created Successfully
        </CardTitle>
        <CardDescription className="text-green-600">
          Your task has been assigned with a unique tracking ID
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Task ID Display */}
        <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
          <div className="flex items-center gap-3">
            <Hash className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm text-gray-500">Task ID</p>
              <p className="text-lg font-mono font-bold text-gray-900">{taskId}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={copyTaskId}
            className="flex items-center gap-2"
          >
            <Copy className="h-4 w-4" />
            Copy ID
          </Button>
        </div>

        {/* Task Details Summary */}
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-gray-900">{taskTitle}</h4>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={getPriorityColor(priority)}>
                {priority.toUpperCase()} PRIORITY
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Assigned To:</p>
              <p className="font-medium">{assignedTo.length} person(s)</p>
            </div>
            <div>
              <p className="text-gray-500">Due Date:</p>
              <p className="font-medium">{new Date(dueDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Created:</p>
              <p className="font-medium">{new Date(createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Status:</p>
              <Badge variant="outline">Not Started</Badge>
            </div>
          </div>
        </div>

        {/* Task ID Format Information */}
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h5 className="text-sm font-medium text-blue-900 mb-2">Task ID Format</h5>
          <p className="text-xs text-blue-700">
            <strong>TSK-</strong> (prefix) + <strong>6-digit timestamp</strong> + <strong>4-character random</strong>
          </p>
          <p className="text-xs text-blue-600 mt-1">
            This unique ID can be used to track the task throughout its lifecycle.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Component to show Task ID format examples
export function TaskIdFormatGuide({ className }: { className?: string }) {
  const examples = [
    { id: 'TSK-123456-ABCD', description: 'Foundation work task' },
    { id: 'TSK-789012-EFGH', description: 'Interior painting task' },
    { id: 'TSK-345678-IJKL', description: 'Electrical wiring task' },
  ];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">Task ID Format Guide</CardTitle>
        <CardDescription>
          Understanding how task IDs are generated in the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Format Structure:</h4>
            <div className="font-mono text-sm bg-gray-100 p-3 rounded">
              <span className="text-blue-600">TSK</span>-
              <span className="text-green-600">XXXXXX</span>-
              <span className="text-purple-600">XXXX</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-2 text-xs">
              <div className="text-blue-600">
                <strong>TSK:</strong> Task prefix
              </div>
              <div className="text-green-600">
                <strong>XXXXXX:</strong> Timestamp
              </div>
              <div className="text-purple-600">
                <strong>XXXX:</strong> Random chars
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Example Task IDs:</h4>
            <div className="space-y-2">
              {examples.map(example => (
                <div key={example.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="font-mono text-sm">{example.id}</span>
                  <span className="text-xs text-gray-500">{example.description}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> Task IDs are automatically generated and cannot be manually set. 
              They are unique across the entire system and maintain chronological order.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}