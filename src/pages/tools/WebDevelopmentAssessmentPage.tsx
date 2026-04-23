import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Globe, ArrowRight, CheckCircle2 } from 'lucide-react';

const WebDevelopmentAssessmentPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    // Contact Information
    fullName: '',
    email: '',
    phone: '',
    company: '',
    
    // Business Information
    businessType: '',
    industry: '',
    targetAudience: '',
    
    // Website Goals
    websiteGoal: '',
    websiteType: '',
    features: [] as string[],
    
    // Design & Content
    designPreference: '',
    hasExistingBranding: '',
    contentReady: '',
    
    // Technical Requirements
    cmsPreference: '',
    hostingPreference: '',
    integrations: '',
    
    // Budget & Timeline
    budget: '',
    timeline: '',
    
    // Additional Information
    additionalNotes: '',
  });

  const websiteTypes = [
    'Business Website',
    'E-commerce Store',
    'Portfolio/Personal',
    'Blog/Content Site',
    'Landing Page',
    'Web Application',
    'Corporate Website',
    'Non-profit/Charity',
  ];

  const featureOptions = [
    'Contact Forms',
    'Blog/News Section',
    'E-commerce/Shopping Cart',
    'User Accounts/Login',
    'Payment Integration',
    'Email Marketing Integration',
    'Social Media Integration',
    'Live Chat',
    'Booking/Scheduling',
    'Multilingual Support',
    'Search Functionality',
    'Custom Forms',
  ];

  const handleFeatureToggle = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('assessment_surveys')
        .insert({
          survey_type: 'web_development',
          survey_data: formData,
          completion_status: 'completed',
          completion_percentage: 100,
        });

      if (error) throw error;

      toast({
        title: 'Assessment Submitted Successfully!',
        description: 'Our team will review your requirements and contact you shortly.',
      });

      navigate('/tools');
    } catch (error) {
      console.error('Error submitting assessment:', error);
      toast({
        title: 'Submission Failed',
        description: 'Please try again or contact support.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Company Name</Label>
            <Input
              id="company"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              placeholder="Your Company"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Business Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="businessType">Business Type *</Label>
            <Select value={formData.businessType} onValueChange={(value) => setFormData({ ...formData, businessType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select business type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="startup">Startup</SelectItem>
                <SelectItem value="small-business">Small Business</SelectItem>
                <SelectItem value="medium-business">Medium Business</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="non-profit">Non-profit</SelectItem>
                <SelectItem value="personal">Personal/Individual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry *</Label>
            <Input
              id="industry"
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              placeholder="e.g., Technology, Healthcare, Retail"
            />
          </div>
        </div>
        <div className="space-y-2 mt-4">
          <Label htmlFor="targetAudience">Target Audience</Label>
          <Textarea
            id="targetAudience"
            value={formData.targetAudience}
            onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            placeholder="Describe your target audience..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Website Goals & Type</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="websiteGoal">Primary Website Goal *</Label>
            <Textarea
              id="websiteGoal"
              value={formData.websiteGoal}
              onChange={(e) => setFormData({ ...formData, websiteGoal: e.target.value })}
              placeholder="What do you want to achieve with your website?"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="websiteType">Website Type *</Label>
            <Select value={formData.websiteType} onValueChange={(value) => setFormData({ ...formData, websiteType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select website type" />
              </SelectTrigger>
              <SelectContent>
                {websiteTypes.map(type => (
                  <SelectItem key={type} value={type.toLowerCase().replace(/\s+/g, '-')}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Desired Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {featureOptions.map((feature) => (
            <div key={feature} className="flex items-center space-x-2">
              <Checkbox
                id={feature}
                checked={formData.features.includes(feature)}
                onCheckedChange={() => handleFeatureToggle(feature)}
              />
              <Label htmlFor={feature} className="cursor-pointer">{feature}</Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Design & Content</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="designPreference">Design Preference</Label>
            <Select value={formData.designPreference} onValueChange={(value) => setFormData({ ...formData, designPreference: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select design style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="modern-minimalist">Modern & Minimalist</SelectItem>
                <SelectItem value="bold-creative">Bold & Creative</SelectItem>
                <SelectItem value="professional-corporate">Professional Corporate</SelectItem>
                <SelectItem value="playful-colorful">Playful & Colorful</SelectItem>
                <SelectItem value="elegant-sophisticated">Elegant & Sophisticated</SelectItem>
                <SelectItem value="not-sure">Not Sure Yet</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="hasExistingBranding">Do you have existing branding?</Label>
            <Select value={formData.hasExistingBranding} onValueChange={(value) => setFormData({ ...formData, hasExistingBranding: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes-full">Yes, complete brand guidelines</SelectItem>
                <SelectItem value="yes-partial">Yes, logo and colors only</SelectItem>
                <SelectItem value="no">No, need help with branding</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contentReady">Content Readiness</Label>
            <Select value={formData.contentReady} onValueChange={(value) => setFormData({ ...formData, contentReady: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ready">All content ready</SelectItem>
                <SelectItem value="partial">Some content ready</SelectItem>
                <SelectItem value="need-help">Need help with content</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Technical Requirements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cmsPreference">CMS Preference</Label>
            <Select value={formData.cmsPreference} onValueChange={(value) => setFormData({ ...formData, cmsPreference: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select CMS" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wordpress">WordPress</SelectItem>
                <SelectItem value="custom">Custom CMS</SelectItem>
                <SelectItem value="shopify">Shopify</SelectItem>
                <SelectItem value="webflow">Webflow</SelectItem>
                <SelectItem value="no-preference">No Preference</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="hostingPreference">Hosting Preference</Label>
            <Select value={formData.hostingPreference} onValueChange={(value) => setFormData({ ...formData, hostingPreference: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select hosting" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="need-hosting">Need hosting recommendation</SelectItem>
                <SelectItem value="have-hosting">Have existing hosting</SelectItem>
                <SelectItem value="managed">Prefer managed hosting</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2 mt-4">
          <Label htmlFor="integrations">Required Integrations</Label>
          <Textarea
            id="integrations"
            value={formData.integrations}
            onChange={(e) => setFormData({ ...formData, integrations: e.target.value })}
            placeholder="List any third-party services that need to be integrated (e.g., CRM, payment gateways, email marketing)"
            rows={3}
          />
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Budget & Timeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="budget">Estimated Budget *</Label>
            <Select value={formData.budget} onValueChange={(value) => setFormData({ ...formData, budget: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select budget range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="under-5k">Under $5,000</SelectItem>
                <SelectItem value="5k-10k">$5,000 - $10,000</SelectItem>
                <SelectItem value="10k-25k">$10,000 - $25,000</SelectItem>
                <SelectItem value="25k-50k">$25,000 - $50,000</SelectItem>
                <SelectItem value="over-50k">Over $50,000</SelectItem>
                <SelectItem value="flexible">Flexible/To be discussed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timeline">Desired Timeline *</Label>
            <Select value={formData.timeline} onValueChange={(value) => setFormData({ ...formData, timeline: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select timeline" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asap">As soon as possible</SelectItem>
                <SelectItem value="1-2months">1-2 months</SelectItem>
                <SelectItem value="3-4months">3-4 months</SelectItem>
                <SelectItem value="flexible">Flexible timeline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Additional Information</h3>
        <div className="space-y-2">
          <Label htmlFor="additionalNotes">Additional Notes or Questions</Label>
          <Textarea
            id="additionalNotes"
            value={formData.additionalNotes}
            onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
            placeholder="Share any additional information, specific requirements, or questions..."
            rows={5}
          />
        </div>
      </div>
    </div>
  );

  const steps = [
    { number: 1, title: 'Contact & Business Info', render: renderStep1 },
    { number: 2, title: 'Website Goals & Features', render: renderStep2 },
    { number: 3, title: 'Design & Technical', render: renderStep3 },
    { number: 4, title: 'Budget & Timeline', render: renderStep4 },
  ];

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
              <Globe className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">Website Development Assessment</h1>
          <p className="text-muted-foreground">Help us understand your website needs so we can provide tailored recommendations</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {steps.map((step) => (
              <div key={step.number} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  currentStep >= step.number
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {currentStep > step.number ? <CheckCircle2 className="h-5 w-5" /> : step.number}
                </div>
                <span className="text-xs mt-1 text-center hidden md:block">{step.title}</span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-muted rounded-full">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Step {currentStep} of {steps.length}</CardTitle>
            <CardDescription>{steps[currentStep - 1].title}</CardDescription>
          </CardHeader>
          <CardContent>
            {steps[currentStep - 1].render()}

            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              
              {currentStep < steps.length ? (
                <Button
                  onClick={() => setCurrentStep(Math.min(steps.length, currentStep + 1))}
                >
                  Next <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !formData.fullName || !formData.email || !formData.budget || !formData.timeline}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default WebDevelopmentAssessmentPage;
