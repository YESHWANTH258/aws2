
import type { Task, SitePlan, Material, User } from '@/types';
import { TaskList } from '@/components/tasks/task-list';
import { SitePlanDisplay } from '@/components/site-plan/site-plan-display';
import { ProgressOverview } from '@/components/progress/progress-overview';
import { TaskCalendar } from '@/components/calendar/task-calendar';
import { AiCommentRouter } from '@/components/comments/ai-comment-router';
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog';
import { TaskManagementDialog } from '@/components/tasks/task-management-dialog';
import { MaterialsManagementDialog } from '@/components/materials/materials-management-dialog';
import { TaskComments } from '@/components/tasks/task-comments';
import { SitePlanDesigner } from '@/components/siteplan/site-plan-designer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PackagePlus, Download, MessageSquarePlus, Info, Ticket, Layers } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';

interface EngineerDashboardProps {
  tasks: Task[];
  sitePlans: SitePlan[];
  materials: Material[];
  activeSection: string;
}

// Mock current engineer user
const mockEngineerUser: User = {
  id: 'ENG001',
  name: 'Sarah Johnson',
  email: 'sarah.johnson@construction.com',
  role: 'engineer',
  phone: '+1-555-0124',
  specialization: 'Structural Engineering',
  isActive: true,
  createdAt: '2024-01-10T08:00:00Z',
  lastLogin: '2024-12-22T09:15:00Z'
};

export function EngineerDashboard({ tasks, sitePlans, materials, activeSection }: EngineerDashboardProps) {
  const currentSitePlan = sitePlans[0] || null;
  const { toast } = useToast();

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
          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            <div className="lg:col-span-2 xl:col-span-3">
              <ProgressOverview tasks={tasks} />
            </div>
            <Card className="xl:col-span-1 shadow-lg">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common engineer tasks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <CreateTaskDialog />
                <TaskManagementDialog tasks={tasks} />
                <MaterialsManagementDialog materials={materials} />
                <Button className="w-full" variant="default" onClick={() => handleQuickAction('Download Reports')}><Download className="mr-2 h-4 w-4"/> Download Reports</Button>
              </CardContent>
            </Card>
             <div className="lg:col-span-2 xl:col-span-2">
              <TaskList tasks={tasks} title="Recent Task Updates" currentRole="engineer" />
            </div>
          </div>
        );
      case '#tasks':
        return <TaskList tasks={tasks} title="All Tasks" currentRole="engineer" />;
      case '#tickets':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  Engineering Tickets & Issues
                </CardTitle>
                <CardDescription>
                  Review tickets raised by workers and manage engineering issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TaskComments 
                  taskId="ENG-ALL-TASKS"
                  currentUser={{
                    id: mockEngineerUser.id,
                    name: mockEngineerUser.name,
                    role: 'engineer'
                  }}
                />
              </CardContent>
            </Card>
          </div>
        );
      case '#site-plans':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  Site Plan Designer
                </CardTitle>
                <CardDescription>
                  Design custom site layouts for your construction projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SitePlanDesigner
                  projectId="PRJ-001"
                  engineerId={mockEngineerUser.id}
                  onPlanSaved={(plan) => {
                    toast({
                      title: "Site Plan Saved",
                      description: `Site plan "${plan.name}" has been saved successfully`,
                      variant: "default"
                    });
                  }}
                />
              </CardContent>
            </Card>
            {currentSitePlan && (
              <Card>
                <CardHeader>
                  <CardTitle>Current Site Plan</CardTitle>
                  <CardDescription>View the active site plan for this project</CardDescription>
                </CardHeader>
                <CardContent>
                  <SitePlanDisplay sitePlan={currentSitePlan} tasks={tasks} currentRole="engineer" />
                </CardContent>
              </Card>
            )}
          </div>
        );
      case '#progress':
        return <ProgressOverview tasks={tasks} />;
      case '#inventory':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Inventory Management</CardTitle>
              <CardDescription>Manage construction materials and track inventory levels.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <MaterialsManagementDialog materials={materials} />
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Current Inventory</h4>
                <ul className="list-disc pl-5 space-y-1">
                  {materials.slice(0, 10).map(m => (
                    <li key={m.id} className="text-sm">
                      {m.name} ({m.quantity} {m.unit}) - 
                      <span className={`font-semibold ml-1 ${
                        m.status === 'low-stock' ? 'text-yellow-600' : 
                        m.status === 'out-of-stock' ? 'text-red-600' : 
                        'text-green-600'
                      }`}>
                        {m.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        );
      case '#calendar':
        return <TaskCalendar tasks={tasks} />;
      case '#ai-comments':
        return <AiCommentRouter />;
      case '#team':
         return <Card><CardHeader><CardTitle>Team Management</CardTitle></CardHeader><CardContent><p>Team member list and role assignments will be here.</p></CardContent></Card>;
      case '#settings':
        return <Card><CardHeader><CardTitle>Settings</CardTitle></CardHeader><CardContent><p>Application settings and profile configuration.</p></CardContent></Card>;
      default:
        return <h2 className="text-xl font-semibold">Welcome, Engineer! Select a section from the sidebar.</h2>;
    }
  };

  return (
    <div className="space-y-6">
      <Alert variant="default" className="mb-4">
        <Info className="h-4 w-4" />
        <AlertTitle>MongoDB Connected</AlertTitle>
        <AlertDescription>
          The application is now connected to MongoDB. All changes to tasks, materials, and other data will be saved persistently. You can create, update, and manage your construction data in real-time.
        </AlertDescription>
      </Alert>
      {renderSection()}
    </div>
  );
}
