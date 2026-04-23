
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Check, ArrowRight, Building, Globe, FileText, Users, Briefcase } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAnalytics } from '@/hooks/useAnalytics';
import { supabase } from '@/integrations/supabase/client';
import { useBusinessSetup } from '@/hooks/useBusinessSetup';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BusinessStructures, 
  CommonIndustries, 
  getBusinessStructureLabel, 
  getIndustryLabel 
} from '@/utils/businessSetupValidator';

const services = [
  {
    id: 'business-registration',
    title: 'Business Registration',
    description: 'Set up your LLC, corporation, or other business entity',
    icon: <FileText className="h-6 w-6 text-primary" />,
    path: '/business-setup'
  },
  {
    id: 'virtual-office',
    title: 'Virtual Office',
    description: 'Get a professional business address and mail handling',
    icon: <Building className="h-6 w-6 text-primary" />,
    path: '/virtual-office'
  },
  {
    id: 'digital-tools',
    title: 'Digital Tools',
    description: 'Access essential online tools for business operations',
    icon: <Globe className="h-6 w-6 text-primary" />,
    path: '/digital-tools'
  },
  {
    id: 'recruitment',
    title: 'Recruitment Services',
    description: 'Find the right talent for your business needs',
    icon: <Users className="h-6 w-6 text-primary" />,
    path: '/recruitment-services'
  },
  {
    id: 'training',
    title: 'Professional Training',
    description: 'Upskill your team with live workshops and courses',
    icon: <Briefcase className="h-6 w-6 text-primary" />,
    path: '/training-consulting'
  }
];

type BusinessType = 'startup' | 'small-business' | 'consulting' | 'e-commerce' | 'other';

const OnboardingFlow: React.FC = () => {
  const [step, setStep] = useState(1);
  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [businessIndustry, setBusinessIndustry] = useState<string>('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [progress, setProgress] = useState(25);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { trackCTAClick } = useAnalytics();
  const { businessSetup, saveBusinessSetup } = useBusinessSetup();
  const searchParams = new URLSearchParams(location.search);
  const intent = searchParams.get('intent');
  const course = searchParams.get('course');

  useEffect(() => {
    if (!user) {
      navigate('/auth', { state: { returnTo: '/onboarding' } });
      return;
    }

    // Load existing business setup data if available
    if (businessSetup) {
      if (businessSetup.structure) {
        setBusinessType(businessSetup.structure as BusinessType);
      }
      if (businessSetup.business_name) {
        setBusinessName(businessSetup.business_name);
      }
      if (businessSetup.industry) {
        setBusinessIndustry(businessSetup.industry);
      }
      if (businessSetup.description) {
        setBusinessDescription(businessSetup.description);
      }
      
      // If user has completed onboarding before, maybe skip to where they left off
      if (businessSetup.current_step) {
        const stepMap: Record<string, number> = {
          'business-info': 1,
          'services': 2,
          'recommendations': 3,
          'complete': 4
        };
        
        const savedStep = stepMap[businessSetup.current_step];
        if (savedStep) {
          setStep(savedStep);
          setProgress(savedStep * 25);
        }
      }
    }

    // Calculate progress based on current step
    setProgress(step * 25);
  }, [navigate, step, user, businessSetup]);

  // Training intent preselect and tracking
  useEffect(() => {
    if (intent === 'training') {
      setSelectedServices(prev => prev.includes('training') ? ['training', ...prev.filter(id => id !== 'training')] : ['training', ...prev]);
      if (step === 1) {
        setStep(2);
        setProgress(50);
      }
      trackCTAClick('onboarding-start', 'Onboarding Start', { intent, course });
    }
  }, [intent, course]);

  const handleBusinessTypeSelect = (type: BusinessType) => {
    setBusinessType(type);
  };

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const saveProgress = async (currentStepName: string) => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (!businessType || !businessIndustry) {
        toast.error("Business type and industry are required");
        return;
      }

      // Make sure the type is strictly typed for the database
      const industryValue = CommonIndustries.includes(businessIndustry as any) 
        ? businessIndustry 
        : 'other';
      
      const setupData = {
        business_name: businessName,
        structure: businessType,
        industry: industryValue as typeof CommonIndustries[number],
        description: businessDescription,
        current_step: currentStepName,
        status: 'in_progress' as const
      };
      
      await saveBusinessSetup(setupData);
      toast.success("Progress saved");
    } catch (error) {
      console.error("Error saving progress:", error);
      toast.error("Failed to save progress");
    } finally {
      setLoading(false);
    }
  };
  
  const validateCurrentStep = (): boolean => {
    if (step === 1) {
      if (!businessName.trim()) {
        toast.error("Please enter a business name");
        return false;
      }
      if (!businessType) {
        toast.error("Please select a business type");
        return false;
      }
      if (!businessIndustry) {
        toast.error("Please select an industry");
        return false;
      }
    } else if (step === 2 && selectedServices.length === 0) {
      toast.error("Please select at least one service");
      return false;
    }
    
    return true;
  };

  const handleNext = async () => {
    if (!validateCurrentStep()) return;
    
    const stepNames = ['business-info', 'services', 'recommendations', 'complete'];
    await saveProgress(stepNames[step - 1]);
    
    if (step < 4) {
      setStep(prev => prev + 1);
      window.scrollTo(0, 0);
      trackCTAClick(`onboarding-next-${step}`, `Continue to Step ${step + 1}`);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    
    try {
      // Save user preferences and complete onboarding
      if (businessType) {
        const industryValue = CommonIndustries.includes(businessIndustry as any) 
        ? businessIndustry 
        : 'other';

        await saveBusinessSetup({
          business_name: businessName,
          structure: businessType,
          industry: industryValue as typeof CommonIndustries[number],
          description: businessDescription,
          current_step: 'complete',
          status: 'completed'
        });
      }
      
      // Mark onboarding as completed in profiles
      await supabase
        .from('profiles')
        .update({ 
          onboarding_completed: true,
        })
        .eq('id', user?.id);
      
      // Track completion
      trackCTAClick('onboarding-complete', 'Complete Onboarding');
      
      // Redirect based on selected services
      if (selectedServices.length > 0) {
        const firstServiceId = selectedServices[0];
        const service = services.find(s => s.id === firstServiceId);
        
        if (service) {
          toast.success('Onboarding completed! Redirecting you to get started.');
          navigate(service.path);
          return;
        }
      }
      
      // Default redirect
      toast.success('Onboarding completed!');
      navigate('/home');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error('There was an error completing your onboarding.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Let's Get Your Business Started</h2>
            <p className="text-muted-foreground">
              Tell us about your business so we can provide the best support and resources.
            </p>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input 
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Enter your business name"
                  className="w-full"
                />
              </div>
              
              <h3 className="text-lg font-medium pt-4">What type of business are you starting?</h3>
              <RadioGroup 
                value={businessType || ''} 
                onValueChange={(value) => handleBusinessTypeSelect(value as BusinessType)}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Label 
                    htmlFor="startup" 
                    className={`flex items-start p-4 border rounded-lg cursor-pointer ${businessType === 'startup' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                  >
                    <RadioGroupItem value="startup" id="startup" className="mt-1" />
                    <div className="ml-3">
                      <h4 className="font-medium">Startup</h4>
                      <p className="text-sm text-muted-foreground">New innovative company seeking growth</p>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="small-business" 
                    className={`flex items-start p-4 border rounded-lg cursor-pointer ${businessType === 'small-business' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                  >
                    <RadioGroupItem value="small-business" id="small-business" className="mt-1" />
                    <div className="ml-3">
                      <h4 className="font-medium">Small Business</h4>
                      <p className="text-sm text-muted-foreground">Local or traditional business model</p>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="consulting" 
                    className={`flex items-start p-4 border rounded-lg cursor-pointer ${businessType === 'consulting' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                  >
                    <RadioGroupItem value="consulting" id="consulting" className="mt-1" />
                    <div className="ml-3">
                      <h4 className="font-medium">Consulting</h4>
                      <p className="text-sm text-muted-foreground">Professional services and expertise</p>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="e-commerce" 
                    className={`flex items-start p-4 border rounded-lg cursor-pointer ${businessType === 'e-commerce' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                  >
                    <RadioGroupItem value="e-commerce" id="e-commerce" className="mt-1" />
                    <div className="ml-3">
                      <h4 className="font-medium">E-commerce</h4>
                      <p className="text-sm text-muted-foreground">Online sales and digital products</p>
                    </div>
                  </Label>
                  
                  <Label 
                    htmlFor="other" 
                    className={`flex items-start p-4 border rounded-lg cursor-pointer ${businessType === 'other' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}
                  >
                    <RadioGroupItem value="other" id="other" className="mt-1" />
                    <div className="ml-3">
                      <h4 className="font-medium">Other</h4>
                      <p className="text-sm text-muted-foreground">Different business model</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
              
              <div className="space-y-2 pt-4">
                <Label htmlFor="industry">Industry</Label>
                <Select
                  value={businessIndustry}
                  onValueChange={setBusinessIndustry}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {CommonIndustries.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {getIndustryLabel(industry)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2 pt-4">
                <Label htmlFor="description">Business Description (Optional)</Label>
                <textarea
                  id="description"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Briefly describe your business and its goals"
                  className="w-full min-h-[120px] p-3 border rounded-md"
                  rows={4}
                />
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Select Your Services</h2>
            <p className="text-muted-foreground">
              Choose the services that would benefit your business the most.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map(service => (
                <div 
                  key={service.id}
                  onClick={() => handleServiceToggle(service.id)}
                  className={`flex items-start p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedServices.includes(service.id) 
                      ? 'border-primary bg-primary/5' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mr-4">
                    {service.icon}
                  </div>
                  <div>
                    <h4 className="font-medium">{service.title}</h4>
                    <p className="text-sm text-muted-foreground">{service.description}</p>
                  </div>
                  {selectedServices.includes(service.id) && (
                    <Check className="ml-auto text-primary h-5 w-5" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Your Personalized Recommendations</h2>
            <p className="text-muted-foreground">
              Based on your selections, we recommend the following services to help your {businessType} succeed in the {getIndustryLabel(businessIndustry)} industry.
            </p>
            
            <div className="space-y-4">
              {selectedServices.length > 0 ? (
                selectedServices.map(serviceId => {
                  const service = services.find(s => s.id === serviceId);
                  if (!service) return null;
                  
                  return (
                    <Card key={service.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center mr-3">
                            {service.icon}
                          </div>
                          <CardTitle className="text-xl">{service.title}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <CardDescription>{service.description}</CardDescription>
                        
                        {service.id === 'business-registration' && (
                          <div className="mt-3 text-sm">
                            <p className="font-medium">Recommended for your {getBusinessStructureLabel(businessType || '')}:</p>
                            <ul className="list-disc pl-5 mt-2 space-y-1 text-muted-foreground">
                              <li>Business name registration</li>
                              <li>Legal structure setup ({getBusinessStructureLabel(businessType || '')})</li>
                              <li>Required documentation filing</li>
                              <li>Tax ID registration</li>
                            </ul>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" asChild className="w-full">
                          <a href={service.path}>Learn More</a>
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })
              ) : (
                <div className="text-center p-6 border rounded-lg">
                  <p className="text-muted-foreground">
                    You haven't selected any services yet. <Button variant="link" onClick={() => setStep(2)} className="p-0">Go back</Button> to make your selections.
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Ready to Launch Your Business</h2>
            <p className="text-muted-foreground">
              You're all set! Here's a summary of your business and selected services.
            </p>
            
            <div className="bg-primary/5 p-4 rounded-lg mb-6">
              <h3 className="font-medium mb-2">Business Information:</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Business Name:</span>
                  <span className="font-medium">{businessName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Business Type:</span>
                  <span className="font-medium capitalize">{getBusinessStructureLabel(businessType || '')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Industry:</span>
                  <span className="font-medium">{getIndustryLabel(businessIndustry)}</span>
                </div>
                {businessDescription && (
                  <div>
                    <span className="text-muted-foreground block mb-1">Description:</span>
                    <p className="text-sm bg-white p-2 rounded border">{businessDescription}</p>
                  </div>
                )}
              </div>
            </div>
            
            {selectedServices.length > 0 && (
              <div className="bg-primary/5 p-4 rounded-lg">
                <h3 className="font-medium mb-2">Selected Services:</h3>
                <ul className="space-y-2">
                  {selectedServices.map(serviceId => {
                    const service = services.find(s => s.id === serviceId);
                    return service ? (
                      <li key={service.id} className="flex items-center">
                        <Check className="h-4 w-4 text-primary mr-2" />
                        <span>{service.title}</span>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
            
            <div className="border-t pt-6 mt-6">
              <p className="font-medium">
                What happens next?
              </p>
              <p className="text-muted-foreground mb-4">
                After completing this setup, you'll be directed to your personalized dashboard where you can begin working on your selected services. Your information will be saved and you can continue from where you left off at any time.
              </p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Step {step} of 4</span>
              <span className="text-sm font-medium">{progress}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          <Card>
            <CardContent className="pt-6">
              {renderStep()}
            </CardContent>
            
            <CardFooter className="flex justify-between border-t pt-6">
              {step > 1 ? (
                <Button variant="outline" onClick={handleBack} disabled={loading}>
                  Back
                </Button>
              ) : (
                <div></div> // Empty div to maintain spacing with flexbox
              )}
              
              {step < 4 ? (
                <Button onClick={handleNext} disabled={loading}>
                  {loading ? 'Saving...' : 'Continue'} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleComplete} disabled={loading} className="gap-2">
                  {loading ? 'Processing...' : 'Complete Setup'}
                  <Briefcase className="h-4 w-4" />
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;
