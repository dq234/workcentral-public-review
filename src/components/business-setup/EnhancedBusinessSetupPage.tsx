
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, FileText, Globe, CreditCard, Check, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import StepIndicator, { StepStatus } from './StepIndicator';
import FormField from './FormField';
import { useBusinessSetupProgress } from '@/hooks/useBusinessSetupProgress';
import { useRealTimeValidation, useBusinessNameValidation } from '@/hooks/useRealTimeValidation';

interface BusinessSetupStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  status: StepStatus;
  estimatedTime?: number;
}

const EnhancedBusinessSetupPage = () => {
  const { progress, updateProgress, markStepCompleted } = useBusinessSetupProgress();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Business name validation
  const businessNameValidation = useBusinessNameValidation();

  // Form validation states
  const industryValidation = useRealTimeValidation({
    required: true,
    minLength: 2
  });

  const structureValidation = useRealTimeValidation({
    required: true
  });

  const steps: BusinessSetupStep[] = [
    {
      id: 'registration-check',
      title: 'Registration Check',
      description: 'Verify if your business is already registered',
      icon: FileText,
      status: getStepStatus('registration-check'),
      estimatedTime: 2
    },
    {
      id: 'business-info',
      title: 'Business Information',
      description: 'Enter your business details and check name availability',
      icon: Building2,
      status: getStepStatus('business-info'),
      estimatedTime: 5
    },
    {
      id: 'virtual-office',
      title: 'Virtual Office Setup',
      description: 'Choose your virtual office plan and services',
      icon: Globe,
      status: getStepStatus('virtual-office'),
      estimatedTime: 3
    },
    {
      id: 'digital-tools',
      title: 'Digital Tools',
      description: 'Select additional digital tools for your business',
      icon: Globe,
      status: getStepStatus('digital-tools'),
      estimatedTime: 4
    },
    {
      id: 'payment',
      title: 'Payment & Completion',
      description: 'Review and complete your business setup',
      icon: CreditCard,
      status: getStepStatus('payment'),
      estimatedTime: 3
    }
  ];

  function getStepStatus(stepId: string): StepStatus {
    const currentStep = progress.currentStep;
    const completedSteps = progress.completedSteps;
    
    if (completedSteps.includes(stepId)) {
      return 'completed';
    }
    
    if (currentStep === stepId) {
      return 'current';
    }
    
    return 'pending';
  }

  const handleStepClick = (stepId: string) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    if (stepIndex !== -1 && (steps[stepIndex].status === 'completed' || steps[stepIndex].status === 'current')) {
      setCurrentStepIndex(stepIndex);
      updateProgress({ currentStep: stepId });
    }
  };

  const handleNextStep = async () => {
    const currentStep = steps[currentStepIndex];
    
    if (!validateCurrentStep()) {
      return;
    }

    setIsProcessing(true);
    
    try {
      // Mark current step as completed
      markStepCompleted(currentStep.id);
      
      // Move to next step
      if (currentStepIndex < steps.length - 1) {
        const nextStepIndex = currentStepIndex + 1;
        const nextStep = steps[nextStepIndex];
        
        setCurrentStepIndex(nextStepIndex);
        updateProgress({ currentStep: nextStep.id });
        
        toast.success(`${currentStep.title} completed successfully!`);
      } else {
        // All steps completed
        toast.success('Business setup completed successfully!');
        updateProgress({ currentStep: 'completed' });
      }
    } catch (error) {
      toast.error('Failed to proceed to next step. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const validateCurrentStep = (): boolean => {
    const currentStep = steps[currentStepIndex];
    
    switch (currentStep.id) {
      case 'registration-check':
        return progress.registrationStatus.isRegistered !== undefined;
      
      case 'business-info':
        return (
          progress.formData.businessName.trim() !== '' &&
          progress.formData.industry.trim() !== '' &&
          progress.formData.structure.trim() !== '' &&
          businessNameValidation.validation.isValid
        );
      
      case 'virtual-office':
        return progress.virtualOfficeData.plan !== '';
      
      case 'digital-tools':
        return true; // Optional step
      
      case 'payment':
        return true; // Will be validated in payment component
      
      default:
        return false;
    }
  };

  const handleInputChange = (field: string, value: string) => {
    updateProgress({
      formData: {
        ...progress.formData,
        [field]: value
      }
    });

    // Trigger validation for specific fields
    if (field === 'businessName') {
      businessNameValidation.validate(value);
    } else if (field === 'industry') {
      industryValidation.validate(value);
    } else if (field === 'structure') {
      structureValidation.validate(value);
    }
  };

  const convertValidationStatus = (status: 'valid' | 'invalid' | 'pending' | 'idle'): 'valid' | 'invalid' | 'pending' | undefined => {
    return status === 'idle' ? undefined : status;
  };

  const renderStepContent = () => {
    const currentStep = steps[currentStepIndex];
    
    switch (currentStep.id) {
      case 'registration-check':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Check Business Registration Status</h3>
              <p className="text-gray-600 mb-6">
                Let's first verify if your business name is already registered with the Corporate Affairs Commission (CAC).
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2"
                onClick={() => {
                  updateProgress({
                    registrationStatus: { isRegistered: false }
                  });
                }}
              >
                <Building2 className="h-6 w-6" />
                <span>New Business Registration</span>
              </Button>
              
              <Button
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2"
                onClick={() => {
                  updateProgress({
                    registrationStatus: { isRegistered: true }
                  });
                }}
              >
                <FileText className="h-6 w-6" />
                <span>Already Registered</span>
              </Button>
            </div>
            
            {progress.registrationStatus.isRegistered !== undefined && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800">
                  {progress.registrationStatus.isRegistered 
                    ? "Great! We'll help you set up additional services for your registered business."
                    : "Perfect! We'll guide you through the complete business registration process."
                  }
                </p>
              </div>
            )}
          </div>
        );

      case 'business-info':
        return (
          <div className="space-y-6">
            <FormField
              label="Business Name"
              name="businessName"
              value={progress.formData.businessName}
              onChange={(value) => handleInputChange('businessName', value)}
              placeholder="Enter your business name"
              required
              helpText="This will be checked for availability with CAC"
              validation={convertValidationStatus(businessNameValidation.validation.status)}
              error={businessNameValidation.validation.error}
            />
            
            <FormField
              label="Industry"
              name="industry"
              type="select"
              value={progress.formData.industry}
              onChange={(value) => handleInputChange('industry', value)}
              placeholder="Select your industry"
              required
              options={[
                { value: 'technology', label: 'Technology' },
                { value: 'healthcare', label: 'Healthcare' },
                { value: 'finance', label: 'Finance' },
                { value: 'education', label: 'Education' },
                { value: 'retail', label: 'Retail' },
                { value: 'manufacturing', label: 'Manufacturing' },
                { value: 'services', label: 'Professional Services' },
                { value: 'other', label: 'Other' }
              ]}
              validation={convertValidationStatus(industryValidation.validation.status)}
              error={industryValidation.validation.error}
            />
            
            <FormField
              label="Business Structure"
              name="structure"
              type="select"
              value={progress.formData.structure}
              onChange={(value) => handleInputChange('structure', value)}
              placeholder="Select business structure"
              required
              options={[
                { value: 'limited-liability', label: 'Limited Liability Company (LLC)' },
                { value: 'business-name', label: 'Business Name Registration' },
                { value: 'incorporated-trustees', label: 'Incorporated Trustees' },
                { value: 'partnership', label: 'Partnership' }
              ]}
              validation={convertValidationStatus(structureValidation.validation.status)}
              error={structureValidation.validation.error}
            />
            
            <FormField
              label="Business Description"
              name="description"
              type="textarea"
              value={progress.formData.description}
              onChange={(value) => handleInputChange('description', value)}
              placeholder="Briefly describe your business activities"
              helpText="This helps us provide better recommendations"
            />
          </div>
        );

      case 'virtual-office':
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Choose Your Virtual Office Plan</h3>
              <p className="text-gray-600">
                Get a professional business address and mail handling services
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  id: 'basic',
                  name: 'Basic',
                  price: '₦25,000',
                  period: '/month',
                  features: ['Professional business address', 'Mail collection', 'Basic reception services']
                },
                {
                  id: 'professional',
                  name: 'Professional',
                  price: '₦45,000',
                  period: '/month',
                  features: ['Everything in Basic', 'Mail forwarding', 'Phone answering service', '2 meeting room hours/month']
                },
                {
                  id: 'executive',
                  name: 'Executive',
                  price: '₦75,000',
                  period: '/month',
                  features: ['Everything in Professional', 'Dedicated phone line', 'Personal assistant services', '10 meeting room hours/month']
                }
              ].map((plan) => (
                <Card 
                  key={plan.id}
                  className={`cursor-pointer transition-all ${
                    progress.virtualOfficeData.plan === plan.id 
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => updateProgress({
                    virtualOfficeData: { ...progress.virtualOfficeData, plan: plan.id }
                  })}
                >
                  <CardHeader className="text-center">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <div className="text-2xl font-bold text-blue-600">
                      {plan.price}<span className="text-sm font-normal">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center space-x-2">
                          <Check className="h-4 w-4 text-green-500" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'digital-tools':
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Digital Tools & Services</h3>
              <p className="text-gray-600">
                Enhance your business with our integrated digital solutions (Optional)
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { id: 'email', name: 'Business Email', price: '₦5,000/month', description: 'Professional email hosting' },
                { id: 'website', name: 'Website Builder', price: '₦15,000/month', description: 'Easy-to-use website builder' },
                { id: 'crm', name: 'CRM System', price: '₦20,000/month', description: 'Customer relationship management' },
                { id: 'accounting', name: 'Accounting Software', price: '₦12,000/month', description: 'Financial management tools' }
              ].map((tool) => (
                <Card 
                  key={tool.id}
                  className={`cursor-pointer transition-all ${
                    progress.digitalToolsData[tool.id as keyof typeof progress.digitalToolsData]
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => updateProgress({
                    digitalToolsData: {
                      ...progress.digitalToolsData,
                      [tool.id]: !progress.digitalToolsData[tool.id as keyof typeof progress.digitalToolsData]
                    }
                  })}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{tool.name}</h4>
                      <span className="text-sm font-medium text-blue-600">{tool.price}</span>
                    </div>
                    <p className="text-sm text-gray-600">{tool.description}</p>
                    {progress.digitalToolsData[tool.id as keyof typeof progress.digitalToolsData] && (
                      <div className="mt-2">
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />
                          Selected
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'payment':
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Review & Payment</h3>
              <p className="text-gray-600">
                Review your selections and complete your business setup
              </p>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Business Registration (CAC)</span>
                  <span>₦50,000</span>
                </div>
                
                {progress.virtualOfficeData.plan && (
                  <div className="flex justify-between">
                    <span>Virtual Office ({progress.virtualOfficeData.plan})</span>
                    <span>
                      {progress.virtualOfficeData.plan === 'basic' ? '₦25,000' :
                       progress.virtualOfficeData.plan === 'professional' ? '₦45,000' : '₦75,000'}
                    </span>
                  </div>
                )}
                
                {Object.entries(progress.digitalToolsData).map(([key, selected]) => {
                  if (!selected) return null;
                  const prices = { email: 5000, website: 15000, crm: 20000, accounting: 12000 };
                  return (
                    <div key={key} className="flex justify-between">
                      <span>{key.charAt(0).toUpperCase() + key.slice(1)} Tool</span>
                      <span>₦{prices[key as keyof typeof prices].toLocaleString()}</span>
                    </div>
                  );
                })}
                
                <div className="border-t pt-4 flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>₦{calculateTotal().toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
            
            <Button className="w-full" size="lg">
              Proceed to Payment
            </Button>
          </div>
        );

      default:
        return <div>Step content not found</div>;
    }
  };

  const calculateTotal = (): number => {
    let total = 50000; // Base CAC registration fee
    
    // Add virtual office cost
    if (progress.virtualOfficeData.plan) {
      const virtualOfficePrices = { basic: 25000, professional: 45000, executive: 75000 };
      total += virtualOfficePrices[progress.virtualOfficeData.plan as keyof typeof virtualOfficePrices] || 0;
    }
    
    // Add digital tools cost
    const toolPrices = { email: 5000, website: 15000, crm: 20000, accounting: 12000 };
    Object.entries(progress.digitalToolsData).forEach(([key, selected]) => {
      if (selected) {
        total += toolPrices[key as keyof typeof toolPrices] || 0;
      }
    });
    
    return total;
  };

  const calculateProgress = (): number => {
    const completedSteps = progress.completedSteps.length;
    const totalSteps = steps.length;
    return Math.round((completedSteps / totalSteps) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Complete Business Setup
          </h1>
          <p className="text-gray-600">
            Get your business registered and operational in Nigeria with our comprehensive setup process
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Setup Progress
            </span>
            <span className="text-sm font-medium text-gray-700">
              {calculateProgress()}%
            </span>
          </div>
          <Progress value={calculateProgress()} className="h-2" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Step Indicator Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <StepIndicator
                steps={steps}
                currentStepId={steps[currentStepIndex].id}
                onStepClick={handleStepClick}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader className="border-b">
                <div className="flex items-center space-x-3">
                  {React.createElement(steps[currentStepIndex].icon, {
                    className: "h-6 w-6 text-blue-600"
                  })}
                  <div>
                    <CardTitle className="text-xl">
                      {steps[currentStepIndex].title}
                    </CardTitle>
                    <CardDescription>
                      {steps[currentStepIndex].description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                {renderStepContent()}
              </CardContent>
              
              <div className="border-t p-6 flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  Step {currentStepIndex + 1} of {steps.length}
                  {steps[currentStepIndex].estimatedTime && (
                    <span className="ml-2">
                      • ~{steps[currentStepIndex].estimatedTime} min
                    </span>
                  )}
                </div>
                
                <div className="flex space-x-3">
                  {currentStepIndex > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        const prevIndex = currentStepIndex - 1;
                        setCurrentStepIndex(prevIndex);
                        updateProgress({ currentStep: steps[prevIndex].id });
                      }}
                      disabled={isProcessing}
                    >
                      Previous
                    </Button>
                  )}
                  
                  <Button
                    onClick={handleNextStep}
                    disabled={isProcessing || !validateCurrentStep()}
                    className="min-w-[120px]"
                  >
                    {isProcessing ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Processing...</span>
                      </div>
                    ) : currentStepIndex === steps.length - 1 ? (
                      <>
                        Complete Setup
                        <Check className="ml-2 h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedBusinessSetupPage;
