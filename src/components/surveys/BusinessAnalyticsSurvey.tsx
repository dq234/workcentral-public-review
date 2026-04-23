import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ChevronLeft, BarChart3 } from 'lucide-react';
import { useAssessments } from '@/hooks/useAssessments';
import AssessmentResults from './AssessmentResults';

interface BusinessAnalyticsSurveyProps {
  onComplete: (data: any) => void;
}

const BusinessAnalyticsSurvey: React.FC<BusinessAnalyticsSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const { processAssessment, isProcessing, assessmentResults } = useAssessments();
  const [formData, setFormData] = useState({
    // Company Information
    companyName: '',
    industry: '',
    companySize: '',
    revenue: '',
    
    // Current Analytics State
    currentTools: [] as string[],
    dataMaturity: '',
    analyticsTeam: '',
    analyticsSpending: '',
    
    // Data Sources
    dataSources: [] as string[],
    dataQuality: '',
    dataIntegration: '',
    
    // Business Goals
    businessGoals: [] as string[],
    keyMetrics: [] as string[],
    reportingFrequency: '',
    
    // Analytics Needs
    analyticsNeeds: [] as string[],
    useCases: [] as string[],
    urgency: '',
    
    // Success Criteria
    successMetrics: [] as string[],
    expectedBenefits: '',
    additionalRequirements: ''
  });

  const totalSteps = 6;

  const currentToolsOptions = [
    'Google Analytics',
    'Excel/Google Sheets',
    'Tableau',
    'Power BI',
    'Salesforce Analytics',
    'HubSpot Analytics',
    'Custom Dashboards',
    'SQL Databases',
    'Python/R Analytics',
    'No current tools',
    'Other'
  ];

  const dataSourcesOptions = [
    'Website Analytics',
    'CRM Systems',
    'Sales Data',
    'Marketing Platforms',
    'Financial Systems',
    'Customer Support',
    'Social Media',
    'Email Marketing',
    'Inventory Systems',
    'HR Systems',
    'IoT Devices',
    'Third-party APIs'
  ];

  const businessGoalsOptions = [
    'Increase Revenue',
    'Improve Customer Retention',
    'Reduce Costs',
    'Optimize Operations',
    'Expand Market Share',
    'Enhance Customer Experience',
    'Improve Product Development',
    'Risk Management',
    'Compliance Reporting',
    'Strategic Planning'
  ];

  const keyMetricsOptions = [
    'Revenue Growth',
    'Customer Acquisition Cost',
    'Customer Lifetime Value',
    'Conversion Rates',
    'Churn Rate',
    'Profit Margins',
    'Operational Efficiency',
    'Employee Productivity',
    'Customer Satisfaction',
    'Market Share',
    'ROI/ROAS',
    'Inventory Turnover'
  ];

  const analyticsNeedsOptions = [
    'Real-time Dashboards',
    'Predictive Analytics',
    'Customer Segmentation',
    'Sales Forecasting',
    'Financial Reporting',
    'Marketing Attribution',
    'Operational Analytics',
    'Risk Analytics',
    'Competitive Analysis',
    'Performance Benchmarking'
  ];

  const useCasesOptions = [
    'Executive Reporting',
    'Sales Performance',
    'Marketing ROI',
    'Customer Analysis',
    'Financial Planning',
    'Operational Monitoring',
    'Product Analytics',
    'Supply Chain',
    'HR Analytics',
    'Quality Control'
  ];

  const successMetricsOptions = [
    'Improved Decision Speed',
    'Increased Revenue',
    'Cost Savings',
    'Better Forecasting Accuracy',
    'Enhanced Customer Insights',
    'Operational Efficiency',
    'Risk Reduction',
    'Competitive Advantage',
    'Data-Driven Culture',
    'ROI Achievement'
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
      surveyType: 'business_analytics',
      surveyData: formData
    });
    
    if (result) {
      onComplete(formData);
    }
  };

  // Show results if assessment is completed
  if (assessmentResults) {
    return <AssessmentResults results={assessmentResults.results} surveyType="business_analytics" />;
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Enter your company name"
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
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="companySize">Company Size</Label>
              <Select value={formData.companySize} onValueChange={(value) => handleInputChange('companySize', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-1000">201-1000 employees</SelectItem>
                  <SelectItem value="1000+">1000+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="revenue">Annual Revenue Range</Label>
              <Select value={formData.revenue} onValueChange={(value) => handleInputChange('revenue', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select revenue range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-1m">Under $1M</SelectItem>
                  <SelectItem value="1m-10m">$1M - $10M</SelectItem>
                  <SelectItem value="10m-50m">$10M - $50M</SelectItem>
                  <SelectItem value="50m-100m">$50M - $100M</SelectItem>
                  <SelectItem value="over-100m">Over $100M</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What analytics tools do you currently use? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {currentToolsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tool-${option}`}
                      checked={formData.currentTools.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('currentTools', option, checked as boolean)}
                    />
                    <Label htmlFor={`tool-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How would you rate your organization's data maturity?</Label>
              <RadioGroup 
                value={formData.dataMaturity} 
                onValueChange={(value) => handleInputChange('dataMaturity', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="basic" id="basic" />
                  <Label htmlFor="basic">Basic - Minimal data collection and manual analysis</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="developing" id="developing" />
                  <Label htmlFor="developing">Developing - Some tools in place, inconsistent processes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="defined" id="defined" />
                  <Label htmlFor="defined">Defined - Structured approach with dedicated tools</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="managed" id="managed" />
                  <Label htmlFor="managed">Managed - Integrated systems with governance</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="optimized" id="optimized" />
                  <Label htmlFor="optimized">Optimized - Advanced analytics with ML/AI capabilities</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="analyticsTeam">Do you have a dedicated analytics team?</Label>
              <Select value={formData.analyticsTeam} onValueChange={(value) => handleInputChange('analyticsTeam', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No dedicated team</SelectItem>
                  <SelectItem value="part-time">Part-time analyst</SelectItem>
                  <SelectItem value="small-team">Small team (1-3 people)</SelectItem>
                  <SelectItem value="medium-team">Medium team (4-10 people)</SelectItem>
                  <SelectItem value="large-team">Large team (10+ people)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What data sources do you have access to? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {dataSourcesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`source-${option}`}
                      checked={formData.dataSources.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('dataSources', option, checked as boolean)}
                    />
                    <Label htmlFor={`source-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How would you rate your current data quality?</Label>
              <RadioGroup 
                value={formData.dataQuality} 
                onValueChange={(value) => handleInputChange('dataQuality', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="poor" id="poor" />
                  <Label htmlFor="poor">Poor - Inconsistent, incomplete, or unreliable data</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fair" id="fair" />
                  <Label htmlFor="fair">Fair - Some quality issues but usable</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="good" id="good" />
                  <Label htmlFor="good">Good - Generally reliable with minor issues</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="excellent" id="excellent" />
                  <Label htmlFor="excellent">Excellent - High quality, consistent, and complete</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">How well integrated are your data sources?</Label>
              <RadioGroup 
                value={formData.dataIntegration} 
                onValueChange={(value) => handleInputChange('dataIntegration', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="siloed" id="siloed" />
                  <Label htmlFor="siloed">Siloed - Data exists in separate systems</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="partially" id="partially" />
                  <Label htmlFor="partially">Partially integrated - Some connections exist</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="well-integrated" id="well-integrated" />
                  <Label htmlFor="well-integrated">Well integrated - Most systems connect</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fully-integrated" id="fully-integrated" />
                  <Label htmlFor="fully-integrated">Fully integrated - Single source of truth</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What are your primary business goals? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {businessGoalsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`goal-${option}`}
                      checked={formData.businessGoals.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('businessGoals', option, checked as boolean)}
                    />
                    <Label htmlFor={`goal-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">Which key metrics do you want to track? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {keyMetricsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`metric-${option}`}
                      checked={formData.keyMetrics.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('keyMetrics', option, checked as boolean)}
                    />
                    <Label htmlFor={`metric-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="reportingFrequency">How often do you need reporting?</Label>
              <Select value={formData.reportingFrequency} onValueChange={(value) => handleInputChange('reportingFrequency', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="real-time">Real-time</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="ad-hoc">Ad-hoc basis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What analytics capabilities do you need? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {analyticsNeedsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`need-${option}`}
                      checked={formData.analyticsNeeds.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('analyticsNeeds', option, checked as boolean)}
                    />
                    <Label htmlFor={`need-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What are your primary use cases? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {useCasesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`usecase-${option}`}
                      checked={formData.useCases.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('useCases', option, checked as boolean)}
                    />
                    <Label htmlFor={`usecase-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How urgent is this analytics implementation?</Label>
              <RadioGroup 
                value={formData.urgency} 
                onValueChange={(value) => handleInputChange('urgency', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="immediate" id="immediate" />
                  <Label htmlFor="immediate">Immediate (within 1 month)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="short-term" id="short-term" />
                  <Label htmlFor="short-term">Short-term (1-3 months)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium-term" id="medium-term" />
                  <Label htmlFor="medium-term">Medium-term (3-6 months)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="long-term" id="long-term" />
                  <Label htmlFor="long-term">Long-term (6+ months)</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">How will you measure analytics success? (Select all that apply)</Label>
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
              <Label htmlFor="expectedBenefits">What specific benefits do you expect from improved analytics?</Label>
              <Textarea
                id="expectedBenefits"
                value={formData.expectedBenefits}
                onChange={(e) => handleInputChange('expectedBenefits', e.target.value)}
                placeholder="Describe the specific improvements or outcomes you expect..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="additionalRequirements">Any additional requirements or constraints?</Label>
              <Textarea
                id="additionalRequirements"
                value={formData.additionalRequirements}
                onChange={(e) => handleInputChange('additionalRequirements', e.target.value)}
                placeholder="Mention any technical constraints, budget considerations, or special requirements..."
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
          <BarChart3 className="h-8 w-8 text-primary" />
          <CardTitle className="text-2xl">Business Analytics Assessment</CardTitle>
        </div>
        <CardDescription>
          Step {currentStep} of {totalSteps}: Help us understand your analytics needs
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
              {isProcessing ? 'Analyzing...' : 'Complete Assessment'}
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

export default BusinessAnalyticsSurvey;