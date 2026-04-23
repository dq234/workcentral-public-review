import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";

interface TalentSolutionsFormData {
  // Contact Information
  contactName: string;
  email: string;
  phone: string;
  jobTitle: string;
  companyName: string;
  website: string;
  companySize: string;
  industry: string;
  
  // Service Needs
  primaryNeeds: string[];
  urgency: string;
  timeline: string;
  budget: string;
  
  // Current Challenges
  currentChallenges: string[];
  painPoints: string;
  goals: string;
  
  // Specific Requirements
  services: string[];
  locations: string;
  specialRequirements: string;
}

interface UnifiedTalentSolutionsSurveyProps {
  onComplete?: (data: TalentSolutionsFormData) => void;
  variant?: 'default' | 'compact';
  source?: string;
}

const UnifiedTalentSolutionsSurvey: React.FC<UnifiedTalentSolutionsSurveyProps> = ({ 
  onComplete, 
  variant = 'default',
  source = 'talent_solutions'
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<TalentSolutionsFormData>({
    contactName: '',
    email: '',
    phone: '',
    jobTitle: '',
    companyName: '',
    website: '',
    companySize: '',
    industry: '',
    primaryNeeds: [],
    urgency: '',
    timeline: '',
    budget: '',
    currentChallenges: [],
    painPoints: '',
    goals: '',
    services: [],
    locations: '',
    specialRequirements: ''
  });

  const updateFormData = (updates: Partial<TalentSolutionsFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const handleArrayToggle = (array: string[], value: string, field: keyof TalentSolutionsFormData) => {
    const newArray = array.includes(value) 
      ? array.filter(item => item !== value)
      : [...array, value];
    updateFormData({ [field]: newArray });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Track submission event
      await trackEvent('talent_solutions_survey_submitted', {
        source,
        variant,
        company_size: formData.companySize,
        industry: formData.industry,
        primary_needs: formData.primaryNeeds
      });

      // Get UTM parameters from URL
      const urlParams = new URLSearchParams(window.location.search);
      const utmData = {
        utm_source: urlParams.get('utm_source'),
        utm_medium: urlParams.get('utm_medium'),
        utm_campaign: urlParams.get('utm_campaign'),
        utm_term: urlParams.get('utm_term'),
        utm_content: urlParams.get('utm_content')
      };

      // Submit to database
      const { error } = await supabase
        .from('talent_solutions_surveys')
        .insert({
          email: formData.email,
          survey_data: formData as any,
          utm_data: utmData as any,
          conversion_source: source
        });

      if (error) throw error;

      toast({
        title: "Thank you for your interest!",
        description: "We've received your submission and will contact you within 24 hours.",
      });

      // Track conversion
      await trackEvent('talent_solutions_conversion', {
        source,
        email: formData.email,
        company_name: formData.companyName
      });

      onComplete?.(formData);
    } catch (error) {
      console.error('Submission error:', error);
      toast({
        title: "Submission Error",
        description: "There was an issue submitting your information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCompact = variant === 'compact';

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">
          Transform Your Talent Strategy
        </CardTitle>
        <CardDescription>
          Tell us about your HR challenges and we'll create a customized solution for your organization.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactName">Full Name *</Label>
              <Input
                id="contactName"
                value={formData.contactName}
                onChange={(e) => updateFormData({ contactName: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Business Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData({ email: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => updateFormData({ phone: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="jobTitle">Job Title *</Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => updateFormData({ jobTitle: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Company Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => updateFormData({ companyName: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="website">Company Website</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => updateFormData({ website: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="companySize">Company Size *</Label>
              <Select onValueChange={(value) => updateFormData({ companySize: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="startup">Startup (1-10 employees)</SelectItem>
                  <SelectItem value="small">Small (11-50 employees)</SelectItem>
                  <SelectItem value="medium">Medium (51-200 employees)</SelectItem>
                  <SelectItem value="large">Large (201-1000 employees)</SelectItem>
                  <SelectItem value="enterprise">Enterprise (1000+ employees)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="industry">Industry *</Label>
              <Select onValueChange={(value) => updateFormData({ industry: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="finance">Finance & Banking</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="retail">Retail & E-commerce</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Primary Needs */}
          <div>
            <Label className="text-base font-medium">What are your primary talent needs? *</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {[
                'Executive Search',
                'Technical Recruiting',
                'Bulk Hiring',
                'Contract Staffing',
                'HR Consulting',
                'Training & Development',
                'Performance Management',
                'Compensation Analysis'
              ].map((need) => (
                <div key={need} className="flex items-center space-x-2">
                  <Checkbox
                    id={need}
                    checked={formData.primaryNeeds.includes(need)}
                    onCheckedChange={() => handleArrayToggle(formData.primaryNeeds, need, 'primaryNeeds')}
                  />
                  <Label htmlFor={need} className="text-sm">{need}</Label>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline & Budget */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-base font-medium">How urgent is this need? *</Label>
              <RadioGroup 
                value={formData.urgency} 
                onValueChange={(value) => updateFormData({ urgency: value })}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="immediate" id="immediate" />
                  <Label htmlFor="immediate">Immediate (within 2 weeks)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="within_month" id="within_month" />
                  <Label htmlFor="within_month">Within a month</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="within_quarter" id="within_quarter" />
                  <Label htmlFor="within_quarter">Within 3 months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="planning" id="planning" />
                  <Label htmlFor="planning">Strategic planning</Label>
                </div>
              </RadioGroup>
            </div>
            <div>
              <Label htmlFor="budget">Budget Range</Label>
              <Select onValueChange={(value) => updateFormData({ budget: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under_10k">Under $10,000</SelectItem>
                  <SelectItem value="10k_25k">$10,000 - $25,000</SelectItem>
                  <SelectItem value="25k_50k">$25,000 - $50,000</SelectItem>
                  <SelectItem value="50k_100k">$50,000 - $100,000</SelectItem>
                  <SelectItem value="100k_plus">$100,000+</SelectItem>
                  <SelectItem value="discuss">Prefer to discuss</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Current Challenges */}
          <div>
            <Label className="text-base font-medium">What are your biggest HR challenges?</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {[
                'Finding qualified candidates',
                'Time-consuming hiring process',
                'High employee turnover',
                'Lack of HR expertise',
                'Compliance issues',
                'Performance management',
                'Training & development',
                'Employee engagement'
              ].map((challenge) => (
                <div key={challenge} className="flex items-center space-x-2">
                  <Checkbox
                    id={challenge}
                    checked={formData.currentChallenges.includes(challenge)}
                    onCheckedChange={() => handleArrayToggle(formData.currentChallenges, challenge, 'currentChallenges')}
                  />
                  <Label htmlFor={challenge} className="text-sm">{challenge}</Label>
                </div>
              ))}
            </div>
          </div>

          {!isCompact && (
            <>
              {/* Pain Points & Goals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="painPoints">Describe your biggest pain points</Label>
                  <Textarea
                    id="painPoints"
                    value={formData.painPoints}
                    onChange={(e) => updateFormData({ painPoints: e.target.value })}
                    placeholder="What challenges are keeping you up at night?"
                    className="h-24"
                  />
                </div>
                <div>
                  <Label htmlFor="goals">What are your talent goals?</Label>
                  <Textarea
                    id="goals"
                    value={formData.goals}
                    onChange={(e) => updateFormData({ goals: e.target.value })}
                    placeholder="What would success look like?"
                    className="h-24"
                  />
                </div>
              </div>

              {/* Special Requirements */}
              <div>
                <Label htmlFor="specialRequirements">Any special requirements or questions?</Label>
                <Textarea
                  id="specialRequirements"
                  value={formData.specialRequirements}
                  onChange={(e) => updateFormData({ specialRequirements: e.target.value })}
                  placeholder="Industry certifications, security clearances, remote work policies, etc."
                  className="h-20"
                />
              </div>
            </>
          )}

          <Button 
            type="submit" 
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Get My Custom Talent Strategy"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default UnifiedTalentSolutionsSurvey;