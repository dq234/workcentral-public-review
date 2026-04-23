import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Check, Building2, User, MapPin, Palette, FileCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ClientTypeStep } from './steps/ClientTypeStep';
import { CompanyDocumentsStep } from './steps/CompanyDocumentsStep';
import { IdentityVerificationStep } from './steps/IdentityVerificationStep';
import { AddressVerificationStep } from './steps/AddressVerificationStep';
import { BrandingAssetsStep } from './steps/BrandingAssetsStep';
import { KYCReviewStep } from './steps/KYCReviewStep';
import { useKYCDocuments } from '@/hooks/kyc/useKYCDocuments';
import { useKYCVerification } from '@/hooks/kyc/useKYCVerification';
import type { KYCFormData, BusinessType, ClientType } from '@/types/kyc';

const STEPS = [
  { id: 'client-type', title: 'Client Type', icon: User, description: 'Tell us about yourself' },
  { id: 'company', title: 'Company Documents', icon: Building2, description: 'Business registration' },
  { id: 'identity', title: 'Identity', icon: User, description: 'ID verification' },
  { id: 'address', title: 'Address', icon: MapPin, description: 'Proof of address' },
  { id: 'branding', title: 'Branding', icon: Palette, description: 'Company logo' },
  { id: 'review', title: 'Review', icon: FileCheck, description: 'Submit for verification' }
];

const initialFormData: KYCFormData = {
  clientType: 'nigerian',
  businessType: 'registered',
  idDocumentType: 'nin',
  utilityBillType: 'phcn'
};

export default function KYCOnboardingWizard() {
  const [searchParams] = useSearchParams();
  const subscriptionId = searchParams.get('subscription') || undefined;
  
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<KYCFormData>(initialFormData);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const { documents, fetchDocuments, uploadDocument, deleteDocument } = useKYCDocuments(customerId || undefined);
  const { verification, createVerification, submitForReview, isInProgress, isVerified } = useKYCVerification(customerId || undefined, subscriptionId);

  // Fetch customer ID on mount
  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate('/auth');
          return;
        }

        const { data: customer } = await supabase
          .from('vo_customers')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (customer) {
          setCustomerId(customer.id);
        } else {
          toast({
            title: 'No Subscription Found',
            description: 'Please subscribe to a virtual office plan first.',
            variant: 'destructive'
          });
          navigate('/services/virtual-office');
        }
      } catch (error) {
        console.error('Error fetching customer:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [navigate, toast]);

  // Fetch documents when customer ID is available
  useEffect(() => {
    if (customerId) {
      fetchDocuments();
    }
  }, [customerId, fetchDocuments]);

  // Redirect if already verified or in progress
  useEffect(() => {
    if (isVerified) {
      toast({
        title: 'Already Verified',
        description: 'Your documents have already been verified.'
      });
      navigate('/app/virtual-office');
    }
  }, [isVerified, navigate, toast]);

  const updateFormData = (updates: Partial<KYCFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const handleNext = async () => {
    // Create verification record on first step if needed
    if (currentStep === 0 && !verification) {
      await createVerification(formData.clientType, formData.businessType);
    }

    // Skip company documents step for non-registered businesses
    if (currentStep === 0 && formData.businessType !== 'registered') {
      setCurrentStep(2); // Skip to identity step
      return;
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    // Handle skip logic when going back
    if (currentStep === 2 && formData.businessType !== 'registered') {
      setCurrentStep(0); // Go back to client type
      return;
    }

    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    const success = await submitForReview(documents);
    if (success) {
      navigate('/app/virtual-office');
    }
  };

  // Calculate visible steps based on business type
  const visibleSteps = formData.businessType === 'registered' 
    ? STEPS 
    : STEPS.filter(s => s.id !== 'company');

  const currentVisibleStepIndex = formData.businessType === 'registered'
    ? currentStep
    : currentStep > 0 ? currentStep - 1 : currentStep;

  const progress = ((currentVisibleStepIndex + 1) / visibleSteps.length) * 100;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isInProgress) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Documents Submitted</CardTitle>
            <CardDescription>
              Your documents are currently being reviewed. We'll notify you once the verification is complete.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/app/virtual-office')} className="w-full">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stepProps = {
    formData,
    onUpdate: updateFormData,
    onNext: handleNext,
    onBack: handleBack,
    customerId: customerId!,
    subscriptionId,
    documents,
    uploadDocument,
    deleteDocument
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Complete Your Verification</h1>
          <p className="text-muted-foreground mt-2">
            Upload the required documents to activate your virtual office
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {currentVisibleStepIndex + 1} of {visibleSteps.length}
            </span>
            <span className="text-sm font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          
          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {visibleSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentVisibleStepIndex;
              const isCompleted = index < currentVisibleStepIndex;
              
              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-colors
                    ${isCompleted ? 'bg-primary text-primary-foreground' : ''}
                    ${isActive ? 'bg-primary/20 text-primary border-2 border-primary' : ''}
                    ${!isActive && !isCompleted ? 'bg-muted text-muted-foreground' : ''}
                  `}>
                    {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <span className={`text-xs mt-1 hidden sm:block ${isActive ? 'font-medium' : 'text-muted-foreground'}`}>
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle>{visibleSteps[currentVisibleStepIndex].title}</CardTitle>
            <CardDescription>{visibleSteps[currentVisibleStepIndex].description}</CardDescription>
          </CardHeader>
          <CardContent>
            {currentStep === 0 && <ClientTypeStep {...stepProps} />}
            {currentStep === 1 && formData.businessType === 'registered' && <CompanyDocumentsStep {...stepProps} />}
            {currentStep === 2 && <IdentityVerificationStep {...stepProps} />}
            {currentStep === 3 && <AddressVerificationStep {...stepProps} />}
            {currentStep === 4 && <BrandingAssetsStep {...stepProps} />}
            {currentStep === 5 && <KYCReviewStep {...stepProps} onSubmit={handleSubmit} />}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          
          {currentStep < STEPS.length - 1 ? (
            <Button onClick={handleNext}>
              Continue
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit}>
              Submit for Verification
              <Check className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
