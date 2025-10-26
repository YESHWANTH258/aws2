'use client';

import React, { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { handleMaterialQuery } from '@/app/actions';
import type { QueryMaterialsOutput } from '@/ai/flows/query-materials';
import { Loader2, Search, Package, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  taskId: z.string().min(1, { message: 'Task ID is required.' }),
  workerId: z.string().min(1, { message: 'Worker ID is required.' }),
});

type FormData = z.infer<typeof formSchema>;

interface MaterialQueryProps {
  defaultTaskId?: string;
  defaultWorkerId?: string;
}

export function MaterialQuery({ defaultTaskId, defaultWorkerId }: MaterialQueryProps) {
  const [isQuerying, setIsQuerying] = useState(false);
  const [queryResult, setQueryResult] = useState<QueryMaterialsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      taskId: defaultTaskId || '',
      workerId: defaultWorkerId || '',
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsQuerying(true);
    setQueryResult(null);
    try {
      const result = await handleMaterialQuery(data);
      setQueryResult(result);
      toast({
        title: 'Material Information Retrieved',
        description: 'AI has analyzed the material allocations for this task.',
        variant: 'default',
      });
    } catch (error) {
      let errorMessage = 'Failed to retrieve material information.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsQuerying(false);
    }
  };

  const getStatusIcon = (status: 'complete' | 'partial' | 'none') => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'partial':
        return <Clock className="h-4 w-4 text-orange-600" />;
      case 'none':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: 'complete' | 'partial' | 'none') => {
    switch (status) {
      case 'complete':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'partial':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'none':
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          <CardTitle>Material Allocation Query</CardTitle>
        </div>
        <CardDescription>
          Enter Task ID and Worker ID to get AI-powered material allocation information
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="taskId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., TSK-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="workerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Worker ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., WRK-007" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isQuerying} className="w-full">
              {isQuerying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Querying Materials...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Query Materials
                </>
              )}
            </Button>
          </CardContent>
        </form>
      </Form>

      {queryResult && (
        <CardContent className="space-y-4 border-t pt-4">
          {/* AI Summary */}
          <Alert>
            <Package className="h-4 w-4" />
            <AlertTitle>AI Analysis</AlertTitle>
            <AlertDescription className="mt-2 text-sm">
              {queryResult.summary}
            </AlertDescription>
          </Alert>

          {/* Materials List */}
          {queryResult.materials.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Material Breakdown:</h4>
              {queryResult.materials.map((material, index) => {
                const progress = (material.allocated / material.needed) * 100;
                return (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(material.status)}
                          <span className="font-medium">{material.name}</span>
                        </div>
                        <Badge variant="outline" className={getStatusColor(material.status)}>
                          {material.status.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Needed</p>
                          <p className="font-semibold">
                            {material.needed} {material.unit}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Allocated</p>
                          <p className="font-semibold text-blue-600">
                            {material.allocated} {material.unit}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Remaining</p>
                          <p
                            className={`font-semibold ${
                              material.remaining > 0 ? 'text-orange-600' : 'text-green-600'
                            }`}
                          >
                            {material.remaining} {material.unit}
                          </p>
                        </div>
                      </div>

                      <div>
                        <Progress value={progress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(progress)}% allocated
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* AI Recommendations */}
          {queryResult.recommendations && (
            <Alert variant="default" className="bg-blue-50">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Recommendations</AlertTitle>
              <AlertDescription className="mt-2 text-sm">
                {queryResult.recommendations}
              </AlertDescription>
            </Alert>
          )}

          {/* Debug Info */}
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-muted-foreground">
              Show Raw Response
            </summary>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
              {JSON.stringify(queryResult, null, 2)}
            </pre>
          </details>
        </CardContent>
      )}
    </Card>
  );
}
