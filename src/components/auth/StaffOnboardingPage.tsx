import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff, CheckCircle, Shield, User } from 'lucide-react';
import { Progress } from "@/components/ui/progress";

const onboardingSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

export const StaffOnboardingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const token = searchParams.get('token');

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema)
  });

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        toast.error('Invalid invitation link');
        navigate('/auth');
        return;
      }

      try {
        const { data, error } = await supabase
          .from('staff_invitations')
          .select('*')
          .eq('invitation_token', token)
          .single();

        if (error || !data) {
          console.error('Token validation error:', error);
          console.log('Token used:', token);
          toast.error('Invalid invitation link');
          navigate('/auth');
          return;
        }

        // Check if invitation was cancelled - reactivate if not expired
        if (data.status === 'cancelled' && new Date(data.expires_at) > new Date()) {
          const { error: reactivateError } = await supabase
            .from('staff_invitations')
            .update({ 
              status: 'pending',
              updated_at: new Date().toISOString()
            })
            .eq('invitation_token', token);

          if (reactivateError) {
            console.error('Error reactivating invitation:', reactivateError);
            toast.error('Unable to reactivate invitation. Please contact HR.');
            navigate('/auth');
            return;
          }
          
          // Update local data
          data.status = 'pending';
          toast.success('Invitation reactivated successfully!');
        }

        // Only check for pending status after potential reactivation
        if (data.status !== 'pending') {
          console.log('Invitation status:', data.status);
          toast.error('This invitation is no longer valid. Please contact HR for assistance.');
          navigate('/auth');
          return;
        }

        // Check if expired
        if (new Date(data.expires_at) < new Date()) {
          toast.error('This invitation has expired. Please contact HR for a new invitation.');
          navigate('/auth');
          return;
        }

        setInvitation(data);
        // Pre-fill form with invitation data
        setValue('email', data.email);
        setValue('firstName', data.first_name);
        setValue('lastName', data.last_name);
        if (data.phone) setValue('phone', data.phone);
        
      } catch (error) {
        console.error('Error validating invitation:', error);
        toast.error('Error validating invitation');
        navigate('/auth');
      } finally {
        setLoading(false);
      }
    };

    validateToken();
  }, [token, navigate, setValue]);

  const onSubmit = async (data: OnboardingForm) => {
    try {
      // Create Supabase auth account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/internal`,
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            phone: data.phone,
            invitation_id: invitation.id
          }
        }
      });

      if (authError) {
        toast.error(authError.message);
        return;
      }

      if (!authData.user) {
        toast.error('Failed to create account');
        return;
      }

      // Update invitation status and create user roles
      const { error: updateError } = await supabase
        .from('staff_invitations')
        .update({
          status: 'accepted',
          accepted_at: new Date().toISOString()
        })
        .eq('id', invitation.id);

      if (updateError) {
        console.error('Error updating invitation:', updateError);
      }

      // Create user roles
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: authData.user.id,
          role: invitation.app_role,
          internal_team_role: invitation.internal_team_role,
          granted_by: invitation.invited_by,
          is_active: true
        });

      if (roleError) {
        console.error('Error creating user role:', roleError);
      }

      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: authData.user.id,
          email: data.email,
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone,
          workspace_id: invitation.workspace_id
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
      }

      toast.success('Account created successfully! Please check your email to verify your account.');
      
      // Progress through onboarding steps
      setCurrentStep(2);
      setTimeout(() => setCurrentStep(3), 1000);
      setTimeout(() => {
        toast.success('Welcome to WorkCentral! Redirecting to your dashboard...');
        navigate('/internal');
      }, 3000);

    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('An error occurred during onboarding');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Validating invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* WorkCentral Header */}
        <div className="text-center">
          <div className="bg-primary text-primary-foreground p-4 rounded-lg mb-4">
            <h1 className="text-2xl font-bold">WorkCentral</h1>
            <p className="text-primary-foreground/80">Staff Onboarding</p>
          </div>
        </div>

        {/* Progress Indicator */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Step {currentStep} of 3</span>
                <span>{Math.round((currentStep / 3) * 100)}%</span>
              </div>
              <Progress value={(currentStep / 3) * 100} className="w-full" />
            </div>
          </CardContent>
        </Card>

        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Complete Your Profile
              </CardTitle>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Welcome, {invitation?.first_name}!</p>
                <p>Position: <span className="font-medium">{invitation?.position}</span></p>
                <p>Department: <span className="font-medium">{invitation?.department}</span></p>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      {...register('firstName')}
                      className={errors.firstName ? 'border-destructive' : ''}
                    />
                    {errors.firstName && (
                      <p className="text-sm text-destructive mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      {...register('lastName')}
                      className={errors.lastName ? 'border-destructive' : ''}
                    />
                    {errors.lastName && (
                      <p className="text-sm text-destructive mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    className={errors.email ? 'border-destructive' : ''}
                    disabled
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number (Optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    className={errors.phone ? 'border-destructive' : ''}
                  />
                  {errors.phone && (
                    <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="password">Create Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      {...register('password')}
                      className={errors.password ? 'border-destructive' : ''}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive mt-1">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    {...register('confirmPassword')}
                    className={errors.confirmPassword ? 'border-destructive' : ''}
                  />
                  {errors.confirmPassword && (
                    <p className="text-sm text-destructive mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating Account...' : 'Complete Onboarding'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {currentStep === 2 && (
          <Card>
            <CardContent className="pt-6 text-center">
              <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Setting Up Your Account</h3>
              <p className="text-muted-foreground">Creating your profile and assigning permissions...</p>
            </CardContent>
          </Card>
        )}

        {currentStep === 3 && (
          <Card>
            <CardContent className="pt-6 text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Welcome to WorkCentral!</h3>
              <p className="text-muted-foreground">Your account has been created successfully. Redirecting to your dashboard...</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};