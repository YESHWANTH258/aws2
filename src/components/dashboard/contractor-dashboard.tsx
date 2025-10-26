
import type { Task, SitePlan, Material } from '@/types';
import { TaskList } from '@/components/tasks/task-list';
import { SitePlanDisplay } from '@/components/site-plan/site-plan-display';
import { TaskCalendar } from '@/components/calendar/task-calendar';
import { AiCommentRouter } from '@/components/comments/ai-comment-router';
import { PhotoUpload } from '@/components/tasks/photo-upload';
import { UserRegistration } from '@/components/auth/user-registration';
import { ProgressDashboard } from '@/components/dashboard/progress-dashboard';
import { TaskAssignment } from '@/components/tasks/task-assignment';
import { TaskManagementDialog } from '@/components/tasks/task-management-dialog';
import { MaterialsManagementDialog } from '@/components/materials/materials-management-dialog';
import { SitePlanManagement } from '@/components/site-plan/site-plan-management';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PackageSearch, Download, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';

interface ContractorDashboardProps {
  tasks: Task[];
  sitePlans: SitePlan[];
  materials: Material[];
  activeSection: string;
}

export function ContractorDashboard({ tasks, sitePlans, materials, activeSection }: ContractorDashboardProps) {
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
          <div className="grid gap-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common contractor tasks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <TaskManagementDialog tasks={tasks.filter(t => t.assigneeRole === 'contractor' || t.assigneeRole === 'worker')} />
                <MaterialsManagementDialog materials={materials} />
                <Button className="w-full" variant="default" onClick={() => handleQuickAction('Download Inventory Report')}><Download className="mr-2 h-4 w-4"/> Download Inventory Report</Button>
              </CardContent>
            </Card>
            <TaskList tasks={tasks} title="Your Assigned Tasks" currentRole="contractor" />
          </div>
        );
      case '#tasks':
        return <TaskList tasks={tasks} title="Manage Your Tasks" currentRole="contractor" />;
      case '#assign-tasks':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Assign New Tasks</CardTitle>
                <CardDescription>
                  Create and assign tasks to engineers and workers with unique tracking IDs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TaskAssignment onTaskAssigned={(task) => {
                  toast({
                    title: "Task Assigned Successfully",
                    description: `Task ${task.id} has been assigned to team members`,
                    variant: "default"
                  });
                }} />
              </CardContent>
            </Card>
          </div>
        );
      case '#site-plans':
        return (
          <div className="space-y-6">
            <SitePlanManagement />
            {currentSitePlan && (
              <Card>
                <CardHeader>
                  <CardTitle>Current Site Plan View</CardTitle>
                </CardHeader>
                <CardContent>
                  <SitePlanDisplay sitePlan={currentSitePlan} tasks={tasks} currentRole="contractor" />
                </CardContent>
              </Card>
            )}
          </div>
        );
       case '#inventory':
        return <Card><CardHeader><CardTitle>Inventory Overview</CardTitle></CardHeader><CardContent><p>View material stock levels and request history.</p><ul className="list-disc pl-5 mt-2">{materials.slice(0,5).map(m => <li key={m.id}>{m.name} ({m.quantity} {m.unit}) - <span className={`font-semibold ${m.status === 'low-stock' ? 'text-yellow-600' : m.status === 'out-of-stock' ? 'text-red-600' : 'text-green-600'}`}>{m.status}</span></li>)}</ul></CardContent></Card>;
      case '#calendar':
        return <TaskCalendar tasks={tasks.filter(t => t.assigneeRole === 'contractor' || t.assigneeRole === 'worker')} />;
      case '#ai-comments':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>AI-Powered Resource Allocation</CardTitle>
                <CardDescription>
                  Use AI to intelligently allocate materials (cement vs interior) based on task type and worker requirements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AiCommentRouter />
              </CardContent>
            </Card>
          </div>
        );
      case '#photo-upload':
        return (
          <div className="grid gap-6 md:grid-cols-2">
            <PhotoUpload
              taskId="TSK-contractor-001"
              workerId="CON-001"
              category="progress"
              maxPhotos={5}
            />
            <Card>
              <CardHeader>
                <CardTitle>Recent Photo Uploads</CardTitle>
                <CardDescription>Latest progress photos from workers</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Photo gallery would be displayed here showing recent uploads from all workers.</p>
              </CardContent>
            </Card>
          </div>
        );
      case '#user-management':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Register New Users</CardTitle>
                <CardDescription>
                  Create accounts for workers and engineers with unique ID generation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UserRegistration />
              </CardContent>
            </Card>
          </div>
        );
      case '#progress-dashboard':
        return (
          <ProgressDashboard 
            projects={[{
              id: 'PRJ-001',
              name: 'Main Construction Project',
              description: 'Primary construction project',
              startDate: '2024-01-01',
              endDate: '2024-12-31',
              status: 'in-progress' as const,
              contractorId: 'CON-001',
              progress: 65
            }]}
            tasks={tasks}
            users={[
              { id: 'CON-001', name: 'Contractor Admin', role: 'contractor' as const },
              { id: 'ENG-001', name: 'Site Engineer', role: 'engineer' as const },
              { id: 'WRK-001', name: 'Lead Worker', role: 'worker' as const }
            ]}
          />
        );
      case '#settings':
        return <Card><CardHeader><CardTitle>Settings</CardTitle></CardHeader><CardContent><p>Application settings and profile configuration.</p></CardContent></Card>;
      default:
        return <h2 className="text-xl font-semibold">Welcome, Contractor! Select a section from the sidebar.</h2>;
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
