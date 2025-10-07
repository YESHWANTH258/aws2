
import type { Task, SitePlan, User } from '@/types';
import { MyTasks } from '@/components/tasks/my-tasks';
import { TaskList } from '@/components/tasks/task-list';
import { SitePlanDisplay } from '@/components/site-plan/site-plan-display';
import { AiCommentRouter } from '@/components/comments/ai-comment-router';
import { PhotoUpload } from '@/components/tasks/photo-upload';
import { TaskComments } from '@/components/tasks/task-comments';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, PackagePlusIcon, Info, Ticket, MessageSquare } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

interface WorkerDashboardProps {
  tasks: Task[];
  sitePlans: SitePlan[];
  activeSection: string;
}

// Mock current user - in real app this would come from auth context
const mockCurrentUser: User = {
  id: 'WRK001',
  name: 'John Smith',
  email: 'john.smith@construction.com',
  role: 'worker',
  phone: '+1-555-0123',
  specialization: 'Concrete Work',
  isActive: true,
  createdAt: '2024-01-15T08:00:00Z',
  lastLogin: '2024-12-22T07:30:00Z'
};

export function WorkerDashboard({ tasks, sitePlans, activeSection }: WorkerDashboardProps) {
  const currentSitePlan = sitePlans[0] || null; 
  const { toast } = useToast();
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [showTickets, setShowTickets] = useState(false);

  const handleQuickAction = (action: string) => {
    toast({
      title: "Action Triggered",
      description: `${action} functionality would be implemented here.`,
    });
    console.log(`${action} clicked`);
  };

  const renderSection = () => {
    switch (activeSection) {
      case '#dashboard':
        return (
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Upload photos and raise material requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full" 
                  variant="default" 
                  onClick={() => setShowPhotoUpload(!showPhotoUpload)}
                >
                  <Camera className="mr-2 h-4 w-4"/> 
                  {showPhotoUpload ? 'Hide' : 'Upload'} Completion Photo
                </Button>
                <Button 
                  className="w-full" 
                  variant="default" 
                  onClick={() => setShowTickets(!showTickets)}
                >
                  <Ticket className="mr-2 h-4 w-4"/> 
                  {showTickets ? 'Hide' : 'Raise'} Material Request
                </Button>
              </CardContent>
            </Card>

            {/* Photo Upload Section */}
            {showPhotoUpload && (
              <Card>
                <CardHeader>
                  <CardTitle>Upload Work Progress Photos</CardTitle>
                  <CardDescription>Document your work completion</CardDescription>
                </CardHeader>
                <CardContent>
                  <PhotoUpload
                    taskId="TSK-CURRENT-001" 
                    workerId={mockCurrentUser.id}
                    category="progress"
                    maxPhotos={5}
                  />
                </CardContent>
              </Card>
            )}

            {/* Task Comments for Material Requests */}
            {showTickets && (
              <Card>
                <CardHeader>
                  <CardTitle>Material Requests & Issues</CardTitle>
                  <CardDescription>Report delays, request materials, or raise tickets</CardDescription>
                </CardHeader>
                <CardContent>
                  <TaskComments 
                    taskId="TSK-CURRENT-001"
                    currentUser={{
                      id: mockCurrentUser.id,
                      name: mockCurrentUser.name,
                      role: 'worker'
                    }}
                  />
                </CardContent>
              </Card>
            )}
            
            {/* My Tasks - Using new component */}
            <MyTasks currentUser={mockCurrentUser} />
          </div>
        );
      case '#tasks':
        return <MyTasks currentUser={mockCurrentUser} />;
      case '#tickets':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  My Tickets & Issues
                </CardTitle>
                <CardDescription>
                  View and manage your tickets for delays, material requests, and issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TaskComments 
                  taskId="ALL-TASKS"
                  currentUser={{
                    id: mockCurrentUser.id,
                    name: mockCurrentUser.name,
                    role: 'worker'
                  }}
                />
              </CardContent>
            </Card>
          </div>
        );
      case '#site-plans':
        return currentSitePlan ? <SitePlanDisplay sitePlan={currentSitePlan} tasks={tasks} currentRole="worker" /> : <p>No site plan sections relevant to your tasks.</p>;
      case '#ai-comments':
        return <AiCommentRouter />;
      case '#settings':
        return <Card><CardHeader><CardTitle>Settings</CardTitle></CardHeader><CardContent><p>View your profile and preferences.</p></CardContent></Card>;
      default:
        return <h2 className="text-xl font-semibold">Welcome, Worker! Select a section from the sidebar.</h2>;
    }
  };

  return (
    <div className="space-y-6">
      <Alert variant="default" className="mb-4">
        <Info className="h-4 w-4" />
        <AlertTitle>Using Mock Data</AlertTitle>
        <AlertDescription>
          Please note: The data displayed in this dashboard (tasks, site plans, etc.) is currently sample data for demonstration purposes. Changes are not saved persistently as no backend database is configured yet.
        </AlertDescription>
      </Alert>
      {renderSection()}
    </div>
  );
}
