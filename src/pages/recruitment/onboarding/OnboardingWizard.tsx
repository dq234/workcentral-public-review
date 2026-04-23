
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import OrganizationStep from './steps/OrganizationStep';
import CompanyDetailsStep from './steps/CompanyDetailsStep';
import PaymentStep from './steps/PaymentStep';

interface OnboardingData {
  organizationName: string;
  logo?: string;
  website?: string;
  description?: string;
  industry?: string;
  companySize?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

const OnboardingWizard = () => {
  const navigate = useNavigate();
  const { profile, organization } = useRecruitmentAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    organizationName: organization?.name || '',
    primaryColor: '#3b82f6',
    secondaryColor: '#1f2937',
  });
  const [loading, setLoading] = useState(false);

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const updateData = (newData: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      await completeOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const completeOnboarding = async () => {
    setLoading(true);
    try {
      // Update organization details
      if (organization?.id) {
        const { error: orgError } = await supabase
          .from('organizations')
          .update({
            name: data.organizationName,
            website: data.website,
            description: data.description,
            industry: data.industry,
            company_size: data.companySize,
            primary_color: data.primaryColor,
            secondary_color: data.secondaryColor,
            updated_at: new Date().toISOString(),
          })
          .eq('id', organization.id);

        if (orgError) throw orgError;
      }

      // For now, we'll skip updating the profiles table with is_onboarded
      // since the column doesn't exist yet in the current schema
      // This will be handled when the database is properly migrated

      toast.success('Onboarding completed successfully!');
      navigate('/recruitment');
    } catch (error) {
      console.error('Onboarding error:', error);
      toast.error('Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <OrganizationStep data={data} updateData={updateData} />;
      case 2:
        return <CompanyDetailsStep data={data} updateData={updateData} />;
      case 3:
        return <PaymentStep data={data} updateData={updateData} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-2xl px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to Workcentral Talent Core
          </h1>
          <p className="text-gray-600 mt-2">
            Let's set up your recruitment platform in just a few steps
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Step {currentStep} of {totalSteps}</CardTitle>
              <span className="text-sm text-gray-500">
                {Math.round(progress)}% complete
              </span>
            </div>
            <Progress value={progress} className="mt-2" />
          </CardHeader>
          
          <CardContent className="space-y-6">
            {renderStep()}
            
            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 1}
              >
                Back
              </Button>
              <Button
                onClick={handleNext}
                disabled={loading}
              >
                {loading ? 'Completing...' : currentStep === totalSteps ? 'Complete Setup' : 'Next'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OnboardingWizard;
