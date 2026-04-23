import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Building2, Users, DollarSign, Calendar, Shield, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface BusinessFormationSurveyData {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  
  // Business Overview
  businessName: string;
  businessIdea: string;
  industry: string;
  targetMarket: string;
  
  // Business Structure Preferences
  businessSize: string;
  numberOfFounders: string;
  investmentPlans: string[];
  liabilityProtection: string;
  taxPreferences: string;
  
  // Financial Information
  startupCapital: string;
  monthlyRevenue: string;
  fundingNeeds: string;
  
  // Timeline & Compliance
  launchTimeline: string;
  complianceKnowledge: string;
  legalConcerns: string[];
  
  // Goals & Support
  primaryGoals: string[];
  supportNeeds: string[];
  budgetRange: string;
}

const initialFormData: BusinessFormationSurveyData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  businessName: '',
  businessIdea: '',
  industry: '',
  targetMarket: '',
  businessSize: '',
  numberOfFounders: '',
  investmentPlans: [],
  liabilityProtection: '',
  taxPreferences: '',
  startupCapital: '',
  monthlyRevenue: '',
  fundingNeeds: '',
  launchTimeline: '',
  complianceKnowledge: '',
  legalConcerns: [],
  primaryGoals: [],
  supportNeeds: [],
  budgetRange: ''
};

interface BusinessFormationSurveyProps {
  onComplete?: (data: BusinessFormationSurveyData) => void;
}

const BusinessFormationSurvey: React.FC<BusinessFormationSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<BusinessFormationSurveyData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    {
      title: 'Personal Information',
      icon: Users,
      description: 'Tell us about yourself'
    },
    {
      title: 'Business Overview',
      icon: Building2,
      description: 'Your business concept and market'
    },
    {
      title: 'Structure Preferences',
      icon: Shield,
      description: 'Legal structure and protection needs'
    },
    {
      title: 'Financial Planning',
      icon: DollarSign,
      description: 'Capital and funding requirements'
    },
    {
      title: 'Timeline & Compliance',
      icon: Calendar,
      description: 'Launch timeline and legal requirements'
    },
    {
      title: 'Goals & Support',
      icon: FileText,
      description: 'Your objectives and support needs'
    }
  ];

  const handleInputChange = (field: keyof BusinessFormationSurveyData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiSelectChange = (field: keyof BusinessFormationSurveyData, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field] as string[]), value]
        : (prev[field] as string[]).filter(item => item !== value)
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-business-formation-recommendations', {
        body: { surveyData: formData }
      });

      if (error) throw error;

      toast.success('Survey submitted successfully! Check your email for personalized recommendations.');
      onComplete?.(formData);
    } catch (error) {
      console.error('Error submitting survey:', error);
      toast.error('Failed to submit survey. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  placeholder="Enter your first name"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  placeholder="Enter your last name"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter your email address"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter your phone number"
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="businessName">Business Name (if known)</Label>
              <Input
                id="businessName"
                value={formData.businessName}
                onChange={(e) => handleInputChange('businessName', e.target.value)}
                placeholder="Enter your business name or idea"
              />
            </div>
            <div>
              <Label htmlFor="businessIdea">Business Concept</Label>
              <Textarea
                id="businessIdea"
                value={formData.businessIdea}
                onChange={(e) => handleInputChange('businessIdea', e.target.value)}
                placeholder="Describe your business idea, products, or services"
                rows={3}
              />
            </div>
            <div>
              <Label>Industry</Label>
              <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="real-estate">Real Estate</SelectItem>
                  <SelectItem value="hospitality">Hospitality</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="targetMarket">Target Market</Label>
              <Textarea
                id="targetMarket"
                value={formData.targetMarket}
                onChange={(e) => handleInputChange('targetMarket', e.target.value)}
                placeholder="Describe your target customers and market"
                rows={2}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label>Expected business size at launch</Label>
              <RadioGroup value={formData.businessSize} onValueChange={(value) => handleInputChange('businessSize', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="solo" id="solo" />
                  <Label htmlFor="solo">Solo entrepreneur</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="small-team" id="small-team" />
                  <Label htmlFor="small-team">Small team (2-10 employees)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium">Medium business (11-50 employees)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="large" id="large" />
                  <Label htmlFor="large">Large business (50+ employees)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Number of founders/partners</Label>
              <RadioGroup value={formData.numberOfFounders} onValueChange={(value) => handleInputChange('numberOfFounders', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label htmlFor="single">Single founder</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="two" id="two" />
                  <Label htmlFor="two">Two founders</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="multiple" id="multiple" />
                  <Label htmlFor="multiple">Multiple founders (3+)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Investment and growth plans (select all that apply)</Label>
              <div className="space-y-2 mt-2">
                {['Self-funded', 'Seeking investors', 'Venture capital', 'Bank loans', 'Government grants', 'Crowdfunding'].map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={option}
                      checked={formData.investmentPlans.includes(option)}
                      onCheckedChange={(checked) => handleMultiSelectChange('investmentPlans', option, checked as boolean)}
                    />
                    <Label htmlFor={option}>{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>How important is liability protection?</Label>
              <RadioGroup value={formData.liabilityProtection} onValueChange={(value) => handleInputChange('liabilityProtection', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="very-important" id="very-important" />
                  <Label htmlFor="very-important">Very important</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="somewhat-important" id="somewhat-important" />
                  <Label htmlFor="somewhat-important">Somewhat important</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="not-important" id="not-important" />
                  <Label htmlFor="not-important">Not important</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label>Startup capital available</Label>
              <Select value={formData.startupCapital} onValueChange={(value) => handleInputChange('startupCapital', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your startup capital range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-100k">Under ₦100,000</SelectItem>
                  <SelectItem value="100k-500k">₦100,000 - ₦500,000</SelectItem>
                  <SelectItem value="500k-1m">₦500,000 - ₦1,000,000</SelectItem>
                  <SelectItem value="1m-5m">₦1,000,000 - ₦5,000,000</SelectItem>
                  <SelectItem value="5m-10m">₦5,000,000 - ₦10,000,000</SelectItem>
                  <SelectItem value="over-10m">Over ₦10,000,000</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Expected monthly revenue (Year 1)</Label>
              <Select value={formData.monthlyRevenue} onValueChange={(value) => handleInputChange('monthlyRevenue', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select expected monthly revenue" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-100k">Under ₦100,000</SelectItem>
                  <SelectItem value="100k-500k">₦100,000 - ₦500,000</SelectItem>
                  <SelectItem value="500k-1m">₦500,000 - ₦1,000,000</SelectItem>
                  <SelectItem value="1m-5m">₦1,000,000 - ₦5,000,000</SelectItem>
                  <SelectItem value="over-5m">Over ₦5,000,000</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Additional funding needs</Label>
              <RadioGroup value={formData.fundingNeeds} onValueChange={(value) => handleInputChange('fundingNeeds', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="none" id="none" />
                  <Label htmlFor="none">No additional funding needed</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="within-year" id="within-year" />
                  <Label htmlFor="within-year">Will need funding within a year</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="future" id="future" />
                  <Label htmlFor="future">May need funding in the future</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Tax considerations preference</Label>
              <RadioGroup value={formData.taxPreferences} onValueChange={(value) => handleInputChange('taxPreferences', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="simplicity" id="simplicity" />
                  <Label htmlFor="simplicity">Simplicity is most important</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="optimization" id="optimization" />
                  <Label htmlFor="optimization">Tax optimization is priority</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="balanced" id="balanced" />
                  <Label htmlFor="balanced">Balanced approach</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label>When do you want to launch?</Label>
              <RadioGroup value={formData.launchTimeline} onValueChange={(value) => handleInputChange('launchTimeline', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="asap" id="asap" />
                  <Label htmlFor="asap">As soon as possible</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1-month" id="1-month" />
                  <Label htmlFor="1-month">Within 1 month</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3-months" id="3-months" />
                  <Label htmlFor="3-months">Within 3 months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="6-months" id="6-months" />
                  <Label htmlFor="6-months">Within 6 months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="flexible" id="flexible" />
                  <Label htmlFor="flexible">Flexible timeline</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>How familiar are you with business compliance requirements?</Label>
              <RadioGroup value={formData.complianceKnowledge} onValueChange={(value) => handleInputChange('complianceKnowledge', value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="very-familiar" id="very-familiar" />
                  <Label htmlFor="very-familiar">Very familiar</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="somewhat-familiar" id="somewhat-familiar" />
                  <Label htmlFor="somewhat-familiar">Somewhat familiar</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="not-familiar" id="not-familiar" />
                  <Label htmlFor="not-familiar">Not familiar</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Legal concerns (select all that apply)</Label>
              <div className="space-y-2 mt-2">
                {[
                  'Business registration process',
                  'Tax registration and filing',
                  'Permits and licenses',
                  'Employment law compliance',
                  'Contract templates',
                  'Intellectual property protection',
                  'Data protection compliance',
                  'Industry-specific regulations'
                ].map((concern) => (
                  <div key={concern} className="flex items-center space-x-2">
                    <Checkbox
                      id={concern}
                      checked={formData.legalConcerns.includes(concern)}
                      onCheckedChange={(checked) => handleMultiSelectChange('legalConcerns', concern, checked as boolean)}
                    />
                    <Label htmlFor={concern}>{concern}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label>Primary business formation goals (select all that apply)</Label>
              <div className="space-y-2 mt-2">
                {[
                  'Quick and simple setup',
                  'Maximum liability protection',
                  'Tax optimization',
                  'Attract investors',
                  'Professional credibility',
                  'Compliance assurance',
                  'Long-term scalability',
                  'Cost minimization'
                ].map((goal) => (
                  <div key={goal} className="flex items-center space-x-2">
                    <Checkbox
                      id={goal}
                      checked={formData.primaryGoals.includes(goal)}
                      onCheckedChange={(checked) => handleMultiSelectChange('primaryGoals', goal, checked as boolean)}
                    />
                    <Label htmlFor={goal}>{goal}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>What support do you need? (select all that apply)</Label>
              <div className="space-y-2 mt-2">
                {[
                  'Business structure recommendation',
                  'Name availability check',
                  'Registration assistance',
                  'Tax setup guidance',
                  'Ongoing compliance support',
                  'Legal document templates',
                  'Accounting setup',
                  'Business banking guidance'
                ].map((support) => (
                  <div key={support} className="flex items-center space-x-2">
                    <Checkbox
                      id={support}
                      checked={formData.supportNeeds.includes(support)}
                      onCheckedChange={(checked) => handleMultiSelectChange('supportNeeds', support, checked as boolean)}
                    />
                    <Label htmlFor={support}>{support}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Budget for business formation services</Label>
              <Select value={formData.budgetRange} onValueChange={(value) => handleInputChange('budgetRange', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-50k">Under ₦50,000</SelectItem>
                  <SelectItem value="50k-100k">₦50,000 - ₦100,000</SelectItem>
                  <SelectItem value="100k-250k">₦100,000 - ₦250,000</SelectItem>
                  <SelectItem value="250k-500k">₦250,000 - ₦500,000</SelectItem>
                  <SelectItem value="over-500k">Over ₦500,000</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center space-x-2 mb-4">
          {React.createElement(steps[currentStep].icon, { className: "h-6 w-6 text-primary" })}
          <CardTitle>{steps[currentStep].title}</CardTitle>
        </div>
        <CardDescription>{steps[currentStep].description}</CardDescription>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Step {currentStep + 1} of {steps.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-6">
          {renderStepContent()}
          
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>
            
            {currentStep === steps.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center space-x-2"
              >
                <span>{isSubmitting ? 'Generating Recommendations...' : 'Get My Recommendations'}</span>
              </Button>
            ) : (
              <Button
                onClick={nextStep}
                className="flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BusinessFormationSurvey;