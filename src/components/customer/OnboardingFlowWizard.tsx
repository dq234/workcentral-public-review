import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useCustomerMigration } from '@/hooks/useCustomerMigration';
import { 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  Building2, 
  Wrench, 
  Link, 
  Rocket,
  Users,
  CreditCard
} from 'lucide-react';
import { toast } from 'sonner';

interface OnboardingStep {
  id: string;
  step_name: string;
  step_status: string;
  completed_at?: string;
  step_data: any;
}

interface OnboardingFlowProps {
  migrationId: string;
  customerName: string;
  currentStep: number;
  onStepComplete?: () => void;
}

const ONBOARDING_STEPS = [
  {
    key: 'welcome',
    title: 'Welcome to WorkCentral SaaS',
    description: 'Introduction to your new business management platform',
    icon: Sparkles,
    color: 'text-purple-600'
  },
  {
    key: 'workspace_setup',
    title: 'Workspace Configuration',
    description: 'Set up your business workspace and preferences',
    icon: Building2,
    color: 'text-blue-600'
  },
  {
    key: 'business_tools_intro',
    title: 'Business Tools Overview',
    description: 'Explore available business management tools',
    icon: Wrench,
    color: 'text-green-600'
  },
  {
    key: 'service_integration',
    title: 'Service Integration',
    description: 'Connect your existing WorkCentral services',
    icon: Link,
    color: 'text-orange-600'
  },
  {
    key: 'trial_activation',
    title: 'Trial Activation',
    description: 'Activate your 30-day free trial',
    icon: Rocket,
    color: 'text-red-600'
  }
];

const OnboardingFlowWizard: React.FC<OnboardingFlowProps> = ({
  migrationId,
  customerName,
  currentStep,
  onStepComplete
}) => {
  const [onboardingSteps, setOnboardingSteps] = useState<OnboardingStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [activeStepKey, setActiveStepKey] = useState('welcome');

  const { updateOnboardingStep, completeMigration, getOnboardingProgress } = useCustomerMigration();

  useEffect(() => {
    loadOnboardingProgress();
  }, [migrationId]);

  const loadOnboardingProgress = async () => {
    setLoading(true);
    try {
      const result = await getOnboardingProgress(migrationId);
      if (result.success && result.data) {
        setOnboardingSteps(result.data);
        
        // Find current active step
        const nextPendingStep = result.data.find(step => step.step_status === 'pending');
        if (nextPendingStep) {
          setActiveStepKey(nextPendingStep.step_name);
        } else {
          // All steps completed
          setActiveStepKey('completed');
        }
      }
    } catch (error) {
      console.error('Error loading onboarding progress:', error);
      toast.error('Failed to load onboarding progress');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteStep = async (stepKey: string, stepData?: any) => {
    setProcessing(true);
    try {
      const result = await updateOnboardingStep(migrationId, stepKey, 'completed', stepData);
      if (result.success) {
        toast.success(`${ONBOARDING_STEPS.find(s => s.key === stepKey)?.title} completed!`);
        
        // Check if this was the last step
        const currentStepIndex = ONBOARDING_STEPS.findIndex(s => s.key === stepKey);
        if (currentStepIndex === ONBOARDING_STEPS.length - 1) {
          // Complete the entire migration
          await completeMigration(migrationId);
          setActiveStepKey('completed');
        } else {
          // Move to next step
          const nextStep = ONBOARDING_STEPS[currentStepIndex + 1];
          setActiveStepKey(nextStep.key);
        }
        
        await loadOnboardingProgress();
        onStepComplete?.();
      }
    } catch (error) {
      console.error('Error completing step:', error);
      toast.error('Failed to complete step');
    } finally {
      setProcessing(false);
    }
  };

  const getStepStatus = (stepKey: string): string => {
    const step = onboardingSteps.find(s => s.step_name === stepKey);
    return step?.step_status || 'pending';
  };

  const getProgressPercentage = () => {
    const completedSteps = onboardingSteps.filter(s => s.step_status === 'completed').length;
    return (completedSteps / ONBOARDING_STEPS.length) * 100;
  };

  const renderStepContent = (step: typeof ONBOARDING_STEPS[0]) => {
    const status = getStepStatus(step.key);
    const Icon = step.icon;
    const isActive = activeStepKey === step.key;
    const isCompleted = status === 'completed';

    switch (step.key) {
      case 'welcome':
        return (
          <Card className={`transition-all ${isActive ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className={`h-6 w-6 ${step.color}`} />
                <div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </div>
                {isCompleted && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
              </div>
            </CardHeader>
            {isActive && (
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">Welcome to WorkCentral SaaS, {customerName}!</h3>
                    <p className="text-muted-foreground mb-4">
                      You're being upgraded from a traditional service customer to our full SaaS platform. 
                      This gives you access to powerful business management tools.
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-green-600" />
                        <span>Team Collaboration</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Building2 className="h-4 w-4 text-blue-600" />
                        <span>Business Analytics</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Wrench className="h-4 w-4 text-orange-600" />
                        <span>Project Management</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CreditCard className="h-4 w-4 text-purple-600" />
                        <span>Financial Tools</span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleCompleteStep(step.key)}
                    disabled={processing}
                    className="w-full"
                  >
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        );

      case 'workspace_setup':
        return (
          <Card className={`transition-all ${isActive ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className={`h-6 w-6 ${step.color}`} />
                <div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </div>
                {isCompleted && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
              </div>
            </CardHeader>
            {isActive && (
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Your workspace has been automatically configured with your business information. 
                    You can customize it further in the settings.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Workspace Features:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Centralized business dashboard</li>
                      <li>• Team member management</li>
                      <li>• Custom branding options</li>
                      <li>• Security and access controls</li>
                    </ul>
                  </div>
                  <Button 
                    onClick={() => handleCompleteStep(step.key)}
                    disabled={processing}
                    className="w-full"
                  >
                    Configure Workspace <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        );

      case 'business_tools_intro':
        return (
          <Card className={`transition-all ${isActive ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className={`h-6 w-6 ${step.color}`} />
                <div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </div>
                {isCompleted && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
              </div>
            </CardHeader>
            {isActive && (
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Explore the comprehensive suite of business tools now available to you.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Finance & Accounting</h4>
                      <p className="text-sm text-green-800">Invoicing, expense tracking, reporting</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <h4 className="font-medium text-orange-900 mb-2">Project Management</h4>
                      <p className="text-sm text-orange-800">Task tracking, team collaboration</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-medium text-purple-900 mb-2">CRM & Sales</h4>
                      <p className="text-sm text-purple-800">Customer management, lead tracking</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Analytics</h4>
                      <p className="text-sm text-blue-800">Business insights, performance metrics</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleCompleteStep(step.key)}
                    disabled={processing}
                    className="w-full"
                  >
                    Explore Tools <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        );

      case 'service_integration':
        return (
          <Card className={`transition-all ${isActive ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className={`h-6 w-6 ${step.color}`} />
                <div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </div>
                {isCompleted && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
              </div>
            </CardHeader>
            {isActive && (
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Your existing WorkCentral services are now integrated with your SaaS account.
                  </p>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-medium text-orange-900 mb-2">Integrated Services:</h4>
                    <ul className="text-sm text-orange-800 space-y-1">
                      <li>• Training room bookings</li>
                      <li>• Private office rentals</li>
                      <li>• Recruitment services</li>
                      <li>• Consulting services</li>
                    </ul>
                  </div>
                  <Button 
                    onClick={() => handleCompleteStep(step.key)}
                    disabled={processing}
                    className="w-full"
                  >
                    Connect Services <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        );

      case 'trial_activation':
        return (
          <Card className={`transition-all ${isActive ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className={`h-6 w-6 ${step.color}`} />
                <div>
                  <CardTitle>{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </div>
                {isCompleted && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
              </div>
            </CardHeader>
            {isActive && (
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold mb-2">🚀 You're All Set!</h3>
                    <p className="text-muted-foreground mb-4">
                      Activate your 30-day free trial to start using all business tools immediately.
                    </p>
                    <div className="flex items-center space-x-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Full access to all features</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleCompleteStep(step.key)}
                    disabled={processing}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                  >
                    Activate Free Trial <Rocket className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (activeStepKey === 'completed') {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-green-900 mb-2">
            Migration Complete! 🎉
          </h2>
          <p className="text-green-800 mb-4">
            {customerName} has been successfully migrated to the SaaS platform.
          </p>
          <Badge variant="default" className="bg-green-600">
            Trial Active - 30 Days Remaining
          </Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Progress</CardTitle>
          <CardDescription>
            Migrating {customerName} to WorkCentral SaaS Platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={getProgressPercentage()} className="w-full" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Step {currentStep} of {ONBOARDING_STEPS.length}</span>
              <span>{Math.round(getProgressPercentage())}% Complete</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onboarding Steps */}
      <div className="space-y-4">
        {ONBOARDING_STEPS.map((step) => renderStepContent(step))}
      </div>
    </div>
  );
};

export default OnboardingFlowWizard;