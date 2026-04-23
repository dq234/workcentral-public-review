import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ChevronLeft, MessageCircle } from 'lucide-react';
import { useAssessments } from '@/hooks/useAssessments';
import AssessmentResults from './AssessmentResults';

interface SocialMediaAuditSurveyProps {
  onComplete: (data: any) => void;
}

const SocialMediaAuditSurvey: React.FC<SocialMediaAuditSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const { processAssessment, isProcessing, assessmentResults } = useAssessments();
  const [formData, setFormData] = useState({
    // Company Information
    companyName: '',
    website: '',
    industry: '',
    targetAudience: '',
    
    // Current Social Media Presence
    platforms: [] as string[],
    accountHandles: '',
    posting_frequency: '',
    teamSize: '',
    
    // Content Strategy
    contentTypes: [] as string[],
    contentGoals: [] as string[],
    contentChallenges: [] as string[],
    
    // Performance & Analytics
    currentMetrics: [] as string[],
    analyticsTools: [] as string[],
    performanceLevel: '',
    
    // Goals & Objectives
    socialMediaGoals: [] as string[],
    successMetrics: [] as string[],
    budget: '',
    timeframe: '',
    
    // Additional Information
    competitorInsights: '',
    specificChallenges: '',
    additionalInfo: ''
  });

  const totalSteps = 6;

  const platformOptions = [
    'Facebook',
    'Instagram',
    'Twitter/X',
    'LinkedIn',
    'YouTube',
    'TikTok',
    'Pinterest',
    'Snapchat',
    'Reddit',
    'Discord',
    'Telegram',
    'WhatsApp Business'
  ];

  const contentTypeOptions = [
    'Educational Posts',
    'Product Showcases',
    'Behind-the-scenes',
    'User-generated Content',
    'Industry News',
    'Company Updates',
    'Video Content',
    'Live Streams',
    'Stories/Reels',
    'Infographics',
    'Blog Shares',
    'Customer Testimonials'
  ];

  const contentGoalsOptions = [
    'Brand Awareness',
    'Lead Generation',
    'Customer Engagement',
    'Sales Conversion',
    'Community Building',
    'Thought Leadership',
    'Customer Support',
    'Product Education',
    'Event Promotion',
    'Recruitment'
  ];

  const contentChallengesOptions = [
    'Lack of Time',
    'Limited Resources',
    'Content Ideas',
    'Consistent Posting',
    'Visual Design',
    'Video Production',
    'Writing Captions',
    'Hashtag Strategy',
    'Audience Engagement',
    'ROI Measurement',
    'Platform Updates',
    'Competition'
  ];

  const currentMetricsOptions = [
    'Followers/Subscribers',
    'Engagement Rate',
    'Reach & Impressions',
    'Click-through Rate',
    'Conversion Rate',
    'Share/Save Rate',
    'Comment Sentiment',
    'Story Completion Rate',
    'Video View Rate',
    'Lead Generation',
    'Website Traffic',
    'Sales Attribution'
  ];

  const analyticsToolsOptions = [
    'Native Platform Analytics',
    'Google Analytics',
    'Hootsuite Analytics',
    'Buffer Analytics',
    'Sprout Social',
    'Later Analytics',
    'Facebook Business Suite',
    'LinkedIn Analytics',
    'YouTube Analytics',
    'Third-party Tools',
    'No analytics tools',
    'Custom Dashboard'
  ];

  const socialMediaGoalsOptions = [
    'Increase Brand Awareness',
    'Generate More Leads',
    'Boost Website Traffic',
    'Improve Customer Engagement',
    'Build Community',
    'Increase Sales',
    'Establish Thought Leadership',
    'Improve Customer Service',
    'Recruit Talent',
    'Launch New Products',
    'Monitor Brand Reputation',
    'Compete Better'
  ];

  const successMetricsOptions = [
    'Follower Growth',
    'Engagement Increase',
    'Website Traffic',
    'Lead Quality',
    'Conversion Rate',
    'Brand Mentions',
    'Share of Voice',
    'Customer Satisfaction',
    'ROI/ROAS',
    'Cost per Acquisition',
    'Brand Sentiment',
    'Community Size'
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayChange = (field: string, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked
        ? [...(prev[field as keyof typeof prev] as string[]), value]
        : (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
    }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const result = await processAssessment({
      surveyType: 'social_media_audit',
      surveyData: formData
    });
    
    if (result) {
      onComplete(formData);
    }
  };

  // Show results if assessment is completed
  if (assessmentResults) {
    return <AssessmentResults results={assessmentResults.results} surveyType="social_media_audit" />;
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="companyName">Company/Brand Name</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Enter your company or brand name"
              />
            </div>
            
            <div>
              <Label htmlFor="website">Website URL</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://yourwebsite.com"
              />
            </div>

            <div>
              <Label htmlFor="industry">Industry</Label>
              <Select value={formData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="fashion">Fashion</SelectItem>
                  <SelectItem value="food-beverage">Food & Beverage</SelectItem>
                  <SelectItem value="fitness">Fitness & Wellness</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="real-estate">Real Estate</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="targetAudience">Target Audience Description</Label>
              <Textarea
                id="targetAudience"
                value={formData.targetAudience}
                onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                placeholder="Describe your ideal customer (age, interests, demographics, etc.)"
                rows={3}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Which social media platforms are you currently using? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {platformOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`platform-${option}`}
                      checked={formData.platforms.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('platforms', option, checked as boolean)}
                    />
                    <Label htmlFor={`platform-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="accountHandles">Social Media Handles/URLs</Label>
              <Textarea
                id="accountHandles"
                value={formData.accountHandles}
                onChange={(e) => handleInputChange('accountHandles', e.target.value)}
                placeholder="List your social media handles or profile URLs (one per line)"
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="postingFrequency">How often do you post content?</Label>
              <Select value={formData.posting_frequency} onValueChange={(value) => handleInputChange('posting_frequency', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select posting frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiple-daily">Multiple times per day</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="few-times-week">Few times per week</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="inconsistent">Inconsistent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="teamSize">Social Media Team Size</Label>
              <Select value={formData.teamSize} onValueChange={(value) => handleInputChange('teamSize', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select team size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="just-me">Just me</SelectItem>
                  <SelectItem value="2-3">2-3 people</SelectItem>
                  <SelectItem value="4-5">4-5 people</SelectItem>
                  <SelectItem value="6-10">6-10 people</SelectItem>
                  <SelectItem value="10+">10+ people</SelectItem>
                  <SelectItem value="outsourced">Outsourced/Agency</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What types of content do you currently post? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {contentTypeOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`content-${option}`}
                      checked={formData.contentTypes.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('contentTypes', option, checked as boolean)}
                    />
                    <Label htmlFor={`content-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What are your content goals? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {contentGoalsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`goal-${option}`}
                      checked={formData.contentGoals.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('contentGoals', option, checked as boolean)}
                    />
                    <Label htmlFor={`goal-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What content challenges do you face? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {contentChallengesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`challenge-${option}`}
                      checked={formData.contentChallenges.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('contentChallenges', option, checked as boolean)}
                    />
                    <Label htmlFor={`challenge-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What metrics do you currently track? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {currentMetricsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`metric-${option}`}
                      checked={formData.currentMetrics.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('currentMetrics', option, checked as boolean)}
                    />
                    <Label htmlFor={`metric-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What analytics tools do you use? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {analyticsToolsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`analytics-${option}`}
                      checked={formData.analyticsTools.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('analyticsTools', option, checked as boolean)}
                    />
                    <Label htmlFor={`analytics-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How would you rate your current social media performance?</Label>
              <RadioGroup 
                value={formData.performanceLevel} 
                onValueChange={(value) => handleInputChange('performanceLevel', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="poor" id="poor" />
                  <Label htmlFor="poor">Poor - Not meeting expectations</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="below-average" id="below-average" />
                  <Label htmlFor="below-average">Below Average - Some engagement but low results</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="average" id="average" />
                  <Label htmlFor="average">Average - Decent engagement and reach</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="good" id="good" />
                  <Label htmlFor="good">Good - Strong engagement and growing audience</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="excellent" id="excellent" />
                  <Label htmlFor="excellent">Excellent - High engagement and consistent growth</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What are your social media goals? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {socialMediaGoalsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`sm-goal-${option}`}
                      checked={formData.socialMediaGoals.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('socialMediaGoals', option, checked as boolean)}
                    />
                    <Label htmlFor={`sm-goal-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How will you measure success? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {successMetricsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`success-${option}`}
                      checked={formData.successMetrics.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('successMetrics', option, checked as boolean)}
                    />
                    <Label htmlFor={`success-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="budget">Monthly Social Media Budget</Label>
              <Select value={formData.budget} onValueChange={(value) => handleInputChange('budget', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-500">Under $500</SelectItem>
                  <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                  <SelectItem value="1000-2500">$1,000 - $2,500</SelectItem>
                  <SelectItem value="2500-5000">$2,500 - $5,000</SelectItem>
                  <SelectItem value="5000-10000">$5,000 - $10,000</SelectItem>
                  <SelectItem value="over-10000">Over $10,000</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="timeframe">Timeframe for seeing results</Label>
              <Select value={formData.timeframe} onValueChange={(value) => handleInputChange('timeframe', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-month">1 month</SelectItem>
                  <SelectItem value="3-months">3 months</SelectItem>
                  <SelectItem value="6-months">6 months</SelectItem>
                  <SelectItem value="12-months">12 months</SelectItem>
                  <SelectItem value="ongoing">Ongoing improvement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="competitorInsights">Who are your main competitors on social media?</Label>
              <Textarea
                id="competitorInsights"
                value={formData.competitorInsights}
                onChange={(e) => handleInputChange('competitorInsights', e.target.value)}
                placeholder="List competitor social media accounts and what you think they do well..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="specificChallenges">What specific challenges would you like help with?</Label>
              <Textarea
                id="specificChallenges"
                value={formData.specificChallenges}
                onChange={(e) => handleInputChange('specificChallenges', e.target.value)}
                placeholder="Describe any specific issues, questions, or areas where you need guidance..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="additionalInfo">Any additional information about your brand or social media presence?</Label>
              <Textarea
                id="additionalInfo"
                value={formData.additionalInfo}
                onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                placeholder="Share any other relevant details, past campaigns, or context that might help with the audit..."
                rows={3}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <MessageCircle className="h-8 w-8 text-primary" />
          <CardTitle className="text-2xl">Social Media Audit Survey</CardTitle>
        </div>
        <CardDescription>
          Step {currentStep} of {totalSteps}: Help us understand your social media presence
        </CardDescription>
        
        <div className="w-full bg-muted rounded-full h-2 mt-4">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="min-h-[400px]">
          {renderStep()}
        </div>
        
        <div className="flex justify-between pt-6 border-t">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>
          
          {currentStep === totalSteps ? (
            <Button onClick={handleSubmit} disabled={isProcessing}>
              {isProcessing ? 'Analyzing...' : 'Complete Audit'}
            </Button>
          ) : (
            <Button onClick={nextStep}>
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SocialMediaAuditSurvey;