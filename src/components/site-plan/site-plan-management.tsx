'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MapPinned, 
  Trash2, 
  Eye, 
  Loader2,
  AlertCircle,
  FileImage
} from 'lucide-react';
import { getSitePlans, deleteSitePlan } from '@/app/site-plans/actions';
import { useToast } from '@/hooks/use-toast';
import type { SitePlan } from '@/types';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function SitePlanManagement() {
  const [sitePlans, setSitePlans] = useState<SitePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<SitePlan | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<SitePlan | null>(null);
  const { toast } = useToast();

  const fetchSitePlans = async () => {
    setLoading(true);
    try {
      const plans = await getSitePlans();
      setSitePlans(plans);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch site plans',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSitePlans();
  }, []);

  const handleView = (plan: SitePlan) => {
    setSelectedPlan(plan);
    setViewDialogOpen(true);
  };

  const handleDeleteClick = (plan: SitePlan) => {
    setPlanToDelete(plan);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!planToDelete) return;

    try {
      await deleteSitePlan(planToDelete.id);
      toast({
        title: 'Site Plan Deleted',
        description: `${planToDelete.name} has been deleted successfully.`,
      });
      setSitePlans(sitePlans.filter(p => p.id !== planToDelete.id));
      setDeleteDialogOpen(false);
      setPlanToDelete(null);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete site plan',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPinned className="h-5 w-5" />
                Site Plans Library
              </CardTitle>
              <CardDescription>
                View and manage all construction site plans
              </CardDescription>
            </div>
            <Badge variant="secondary">{sitePlans.length} Plans</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {sitePlans.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No site plans available. Create a new site plan to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sitePlans.map((plan) => (
                <Card key={plan.id} className="overflow-hidden">
                  <div className="relative h-48 bg-muted">
                    {plan.imageUrl ? (
                      <Image
                        src={plan.imageUrl}
                        alt={plan.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <FileImage className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {plan.annotations.length} zone{plan.annotations.length !== 1 ? 's' : ''}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleView(plan)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteClick(plan)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedPlan?.name}</DialogTitle>
            <DialogDescription>
              Site plan with {selectedPlan?.annotations.length} annotated zones
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedPlan?.imageUrl && (
              <div className="relative h-96 bg-muted rounded-lg overflow-hidden">
                <Image
                  src={selectedPlan.imageUrl}
                  alt={selectedPlan.name}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            {selectedPlan && selectedPlan.annotations.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Zones:</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedPlan.annotations.map((annotation, idx) => (
                    <div key={idx} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{annotation.label}</span>
                        {annotation.status && (
                          <Badge variant="outline" className="text-xs">
                            {annotation.status}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Zone ID: {annotation.zoneId}
                      </p>
                      {annotation.taskId && (
                        <p className="text-xs text-muted-foreground">
                          Task: {annotation.taskId}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Site Plan?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{planToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
