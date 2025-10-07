'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, HardHat, Wrench, Building } from 'lucide-react';
import type { CreateUserInput, AuthResult } from '@/lib/user-service';
import type { UserRole } from '@/types';

const baseUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  role: z.enum(['contractor', 'engineer', 'worker']),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string()
});

const engineerSchema = baseUserSchema.extend({
  specialization: z.string().optional(),
  certifications: z.string().optional()
});

const workerSchema = baseUserSchema.extend({
  skills: z.string().optional(),
  shiftType: z.enum(['day', 'night', 'rotating']).optional()
});

const contractorSchema = baseUserSchema.extend({
  company: z.string().min(1, 'Company name is required'),
  licenseNumber: z.string().min(1, 'License number is required')
});

const userSchema = z.discriminatedUnion('role', [
  engineerSchema.extend({ role: z.literal('engineer') }),
  workerSchema.extend({ role: z.literal('worker') }),
  contractorSchema.extend({ role: z.literal('contractor') })
]).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  }
);

type FormData = z.infer<typeof userSchema>;

interface UserRegistrationProps {
  onRegistrationComplete?: (user: any) => void;
  className?: string;
}

export function UserRegistration({ onRegistrationComplete, className }: UserRegistrationProps) {
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('worker');
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'worker',
      password: '',
      confirmPassword: '',
      // Worker fields
      skills: '',
      shiftType: 'day',
      // Engineer fields
      specialization: '',
      certifications: '',
      // Contractor fields
      company: '',
      licenseNumber: ''
    }
  });

  const watchRole = form.watch('role');

  React.useEffect(() => {
    setSelectedRole(watchRole);
    // Reset role-specific fields when role changes
    if (watchRole === 'engineer') {
      form.setValue('company', '');
      form.setValue('licenseNumber', '');
      form.setValue('skills', '');
      form.setValue('shiftType', 'day');
    } else if (watchRole === 'worker') {
      form.setValue('company', '');
      form.setValue('licenseNumber', '');
      form.setValue('specialization', '');
      form.setValue('certifications', '');
    } else if (watchRole === 'contractor') {
      form.setValue('specialization', '');
      form.setValue('certifications', '');
      form.setValue('skills', '');
      form.setValue('shiftType', 'day');
    }
  }, [watchRole, form]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    
    try {
      const userInput: CreateUserInput = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        password: data.password
      };

      // Add role-specific fields
      if (data.role === 'engineer') {
        userInput.specialization = data.specialization;
        userInput.certifications = data.certifications ? 
          data.certifications.split(',').map(c => c.trim()).filter(c => c.length > 0) : [];
      } else if (data.role === 'worker') {
        userInput.skills = data.skills ? 
          data.skills.split(',').map(s => s.trim()).filter(s => s.length > 0) : [];
        userInput.shiftType = data.shiftType;
      } else if (data.role === 'contractor') {
        userInput.company = data.company;
        userInput.licenseNumber = data.licenseNumber;
      }

      // Call the server action
      const { createUser } = await import('@/lib/user-service');
      const result = await createUser(userInput);

      if (result.success && result.user) {
        toast({
          title: "Registration Successful",
          description: `User ${result.user.name} (ID: ${result.user.id}) has been created successfully.`,
          variant: "default"
        });
        
        form.reset();
        onRegistrationComplete?.(result.user);
      } else {
        toast({
          title: "Registration Failed",
          description: result.error || "Failed to create user account",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Registration Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'contractor': return <Building className="h-4 w-4" />;
      case 'engineer': return <Wrench className="h-4 w-4" />;
      case 'worker': return <HardHat className="h-4 w-4" />;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Register New User
        </CardTitle>
        <CardDescription>
          Create a new account for workers, engineers, or contractors
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1 (555) 123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || 'worker'}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="worker">
                          <div className="flex items-center gap-2">
                            <HardHat className="h-4 w-4" />
                            Worker
                          </div>
                        </SelectItem>
                        <SelectItem value="engineer">
                          <div className="flex items-center gap-2">
                            <Wrench className="h-4 w-4" />
                            Engineer
                          </div>
                        </SelectItem>
                        <SelectItem value="contractor">
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            Contractor
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Enter password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Confirm password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Role-Specific Fields */}
            {selectedRole === 'engineer' && (
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Engineer Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="specialization"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Specialization</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Structural, Electrical" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="certifications"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Certifications (comma-separated)</FormLabel>
                        <FormControl>
                          <Input placeholder="PE, PMP, OSHA" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {selectedRole === 'worker' && (
              <div className="space-y-4 p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-900 flex items-center gap-2">
                  <HardHat className="h-4 w-4" />
                  Worker Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="skills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Skills (comma-separated)</FormLabel>
                        <FormControl>
                          <Input placeholder="Welding, Carpentry, Plumbing" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shiftType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shift Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || 'day'}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="day">Day Shift</SelectItem>
                            <SelectItem value="night">Night Shift</SelectItem>
                            <SelectItem value="rotating">Rotating</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {selectedRole === 'contractor' && (
              <div className="space-y-4 p-4 bg-orange-50 rounded-lg">
                <h4 className="font-medium text-orange-900 flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Contractor Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input placeholder="ABC Construction LLC" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="licenseNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Number</FormLabel>
                        <FormControl>
                          <Input placeholder="LIC-123456789" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  {getRoleIcon(selectedRole)}
                  <span className="ml-2">Create {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Account</span>
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}