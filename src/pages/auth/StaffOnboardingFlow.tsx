import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { StaffOnboardingWelcome } from '@/components/staff/onboarding/StaffOnboardingWelcome';
import { DepartmentSpecificSetup } from '@/components/staff/onboarding/DepartmentSpecificSetup';
import { RolePermissionsSetup } from '@/components/staff/onboarding/RolePermissionsSetup';
import { ComplianceDocuments } from '@/components/staff/onboarding/ComplianceDocuments';
import { OnboardingComplete } from '@/components/staff/onboarding/OnboardingComplete';

interface StaffInvitation {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  position: string;
  department: string;
  start_date: string;
  salary?: number;
  manager_email?: string;
  phone?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  app_role: string;
  internal_team_role?: string;
  workspace_id: string;
  status: string;
  invitation_token: string;
  expires_at: string;
}

export type OnboardingStep = 'welcome' | 'department' | 'permissions' | 'compliance' | 'complete';

const StaffOnboardingFlow: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [invitation, setInvitation] = useState<StaffInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [onboardingData, setOnboardingData] = useState<any>({});

  const token = searchParams.get('token');
  const department = searchParams.get('dept');
  const role = searchParams.get('role');
  const step = searchParams.get('step') as OnboardingStep;

  useEffect(() => {
    if (step && ['welcome', 'department', 'permissions', 'compliance', 'complete'].includes(step)) {
      setCurrentStep(step);
    }
  }, [step]);

  useEffect(() => {
    if (token) {
      fetchInvitation();
    } else {
      setLoading(false);
      toast.error('Invalid invitation link');
    }
  }, [token]);

  const fetchInvitation = async () => {
    try {
      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('invitation_token', token)
        .eq('status', 'pending')
        .single();

      if (error) throw error;

      if (!data) {
        toast.error('Invitation not found or has expired');
        return;
      }

      // Check if invitation has expired
      if (new Date(data.expires_at) < new Date()) {
        toast.error('This invitation has expired');
        return;
      }

      setInvitation(data);
    } catch (error) {
      console.error('Error fetching invitation:', error);
      toast.error('Failed to load invitation details');
    } finally {
      setLoading(false);
    }
  };

  const updateOnboardingData = (key: string, value: any) => {
    setOnboardingData(prev => ({ ...prev, [key]: value }));
  };

  const nextStep = () => {
    const steps: OnboardingStep[] = ['welcome', 'department', 'permissions', 'compliance', 'complete'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      const newStep = steps[currentIndex + 1];
      setCurrentStep(newStep);
      // Update URL with new step
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set('step', newStep);
      navigate(`${window.location.pathname}?${newSearchParams.toString()}`, { replace: true });
    }
  };

  const previousStep = () => {
    const steps: OnboardingStep[] = ['welcome', 'department', 'permissions', 'compliance', 'complete'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      const newStep = steps[currentIndex - 1];
      setCurrentStep(newStep);
      // Update URL with new step
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set('step', newStep);
      navigate(`${window.location.pathname}?${newSearchParams.toString()}`, { replace: true });
    }
  };

  const completeOnboarding = async () => {
    if (!user || !invitation) {
      toast.error('Please sign in to complete onboarding');
      return;
    }

    try {
      // Accept the invitation and set up user roles
      const { data, error } = await supabase.rpc('accept_staff_invitation', {
        p_invitation_token: token,
        p_user_id: user.id
      });

      if (error) throw error;

      const result = data as any;
      if (result?.success) {
        toast.success('Welcome to the team! Your account has been set up successfully.');
        
        // Route to department-specific dashboard
        const departmentDashboards = {
          'Sales': '/sales',
          'Support': '/support',
          'Finance': '/finance',
          'HR': '/people',
          'Legal': '/legal',
          'Executive': '/internal'
        };
        
        const dashboardRoute = departmentDashboards[invitation.department as keyof typeof departmentDashboards] || '/app/dashboard';
        navigate(dashboardRoute);
      } else {
        throw new Error(result?.error || 'Failed to complete onboarding');
      }
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to complete onboarding');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading onboarding flow...</p>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
          <p className="text-muted-foreground mb-4">
            This invitation link is invalid or has expired.
          </p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const stepProps = {
    invitation,
    onboardingData,
    updateOnboardingData,
    nextStep,
    previousStep,
    completeOnboarding,
    user
  };

  return (
    <div className="min-h-screen bg-background">
      {currentStep === 'welcome' && <StaffOnboardingWelcome {...stepProps} />}
      {currentStep === 'department' && <DepartmentSpecificSetup {...stepProps} />}
      {currentStep === 'permissions' && <RolePermissionsSetup {...stepProps} />}
      {currentStep === 'compliance' && <ComplianceDocuments {...stepProps} />}
      {currentStep === 'complete' && <OnboardingComplete {...stepProps} />}
    </div>
  );
};

export default StaffOnboardingFlow;