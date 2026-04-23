import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ChevronLeft, Settings } from 'lucide-react';
import { useAssessments } from '@/hooks/useAssessments';
import AssessmentResults from './AssessmentResults';

interface OperationsSurveyProps {
  onComplete: (data: any) => void;
}

const OperationsSurvey: React.FC<OperationsSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const { processAssessment, isProcessing, assessmentResults } = useAssessments();
  const [formData, setFormData] = useState({
    // Company Information
    companyName: '',
    industry: '',
    companySize: '',
    currentRevenue: '',
    
    // Current Operations
    businessModel: '',
    primaryProcesses: [] as string[],
    operationalChallenges: [] as string[],
    currentTools: [] as string[],
    
    // Process Management
    processDocumentation: '',
    qualityControl: '',
    complianceRequirements: [] as string[],
    
    // Performance Metrics
    currentKPIs: [] as string[],
    performanceTracking: '',
    reportingFrequency: '',
    
    // Improvement Goals
    improvementAreas: [] as string[],
    expectedOutcomes: [] as string[],
    timeline: '',
    budget: '',
    
    // Additional Information
    specificChallenges: '',
    additionalRequirements: ''
  });

  const totalSteps = 6;

  const primaryProcessesOptions = [
    'Order Management',
    'Inventory Management',
    'Supply Chain',
    'Customer Service',
    'Quality Assurance',
    'Financial Management',
    'Human Resources',
    'Production/Manufacturing',
    'Sales Process',
    'Marketing Operations',
    'IT Operations',
    'Compliance Management'
  ];

  const operationalChallengesOptions = [
    'Manual Processes',
    'Data Silos',
    'Poor Communication',
    'Inconsistent Quality',
    'High Costs',
    'Long Lead Times',
    'Resource Constraints',
    'Compliance Issues',
    'Scalability Problems',
    'Customer Complaints',
    'Employee Productivity',
    'Technology Limitations'
  ];

  const currentToolsOptions = [
    'ERP Systems',
    'CRM Software',
    'Project Management Tools',
    'Inventory Systems',
    'Quality Management',
    'Document Management',
    'Workflow Automation',
    'Business Intelligence',
    'Communication Platforms',
    'Financial Software',
    'Custom Solutions',
    'Spreadsheets Only'
  ];

  const complianceRequirementsOptions = [
    'ISO Standards',
    'SOX Compliance',
    'GDPR',
    'HIPAA',
    'FDA Regulations',
    'Financial Regulations',
    'Industry Standards',
    'Safety Requirements',
    'Environmental Standards',
    'Data Security',
    'No Specific Requirements',
    'Other'
  ];

  const currentKPIsOptions = [
    'Revenue Growth',
    'Cost Reduction',
    'Operational Efficiency',
    'Customer Satisfaction',
    'Quality Metrics',
    'Delivery Time',
    'Employee Productivity',
    'Inventory Turnover',
    'Process Cycle Time',
    'Error Rates',
    'Compliance Score',
    'Resource Utilization'
  ];

  const improvementAreasOptions = [
    'Process Automation',
    'Cost Optimization',
    'Quality Improvement',
    'Speed & Efficiency',
    'Customer Experience',
    'Employee Productivity',
    'Data Management',
    'Communication',
    'Compliance',
    'Risk Management',
    'Scalability',
    'Innovation'
  ];

  const expectedOutcomesOptions = [
    'Reduced Costs',
    'Improved Quality',
    'Faster Processes',
    'Better Customer Service',
    'Higher Productivity',
    'Better Compliance',
    'Reduced Errors',
    'Improved Visibility',
    'Better Decision Making',
    'Increased Revenue',
    'Enhanced Scalability',
    'Risk Mitigation'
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
      surveyType: 'operations_assessment',
      surveyData: formData
    });
    
    if (result) {
      onComplete(formData);
    }
  };

  // Show results if assessment is completed
  if (assessmentResults) {
    return <AssessmentResults results={assessmentResults.results} surveyType="operations_assessment" />;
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
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="logistics">Logistics</SelectItem>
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
              <Label htmlFor="currentRevenue">Annual Revenue Range</Label>
              <Select value={formData.currentRevenue} onValueChange={(value) => handleInputChange('currentRevenue', value)}>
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
              <Label htmlFor="businessModel">Business Model</Label>
              <Select value={formData.businessModel} onValueChange={(value) => handleInputChange('businessModel', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your business model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="b2b">B2B (Business to Business)</SelectItem>
                  <SelectItem value="b2c">B2C (Business to Consumer)</SelectItem>
                  <SelectItem value="b2b2c">B2B2C (Business to Business to Consumer)</SelectItem>
                  <SelectItem value="marketplace">Marketplace</SelectItem>
                  <SelectItem value="saas">Software as a Service</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="services">Professional Services</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-base font-medium">What are your primary business processes? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {primaryProcessesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`process-${option}`}
                      checked={formData.primaryProcesses.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('primaryProcesses', option, checked as boolean)}
                    />
                    <Label htmlFor={`process-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What operational challenges do you face? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {operationalChallengesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`challenge-${option}`}
                      checked={formData.operationalChallenges.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('operationalChallenges', option, checked as boolean)}
                    />
                    <Label htmlFor={`challenge-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What tools/systems do you currently use? (Select all that apply)</Label>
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
              <Label className="text-base font-medium">How well are your processes documented?</Label>
              <RadioGroup 
                value={formData.processDocumentation} 
                onValueChange={(value) => handleInputChange('processDocumentation', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="none" id="none" />
                  <Label htmlFor="none">Not documented - Processes exist in people's heads</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="minimal" id="minimal" />
                  <Label htmlFor="minimal">Minimal - Some key processes documented</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="partial" id="partial" />
                  <Label htmlFor="partial">Partial - Most processes documented but outdated</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="comprehensive" id="comprehensive" />
                  <Label htmlFor="comprehensive">Comprehensive - All processes well documented and current</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">How do you handle quality control?</Label>
              <RadioGroup 
                value={formData.qualityControl} 
                onValueChange={(value) => handleInputChange('qualityControl', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="none" id="qc-none" />
                  <Label htmlFor="qc-none">No formal quality control</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="basic" id="qc-basic" />
                  <Label htmlFor="qc-basic">Basic checks and reviews</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="structured" id="qc-structured" />
                  <Label htmlFor="qc-structured">Structured QC processes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="qc-advanced" />
                  <Label htmlFor="qc-advanced">Advanced QMS with continuous improvement</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What compliance requirements do you have? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {complianceRequirementsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`compliance-${option}`}
                      checked={formData.complianceRequirements.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('complianceRequirements', option, checked as boolean)}
                    />
                    <Label htmlFor={`compliance-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What KPIs do you currently track? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {currentKPIsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`kpi-${option}`}
                      checked={formData.currentKPIs.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('currentKPIs', option, checked as boolean)}
                    />
                    <Label htmlFor={`kpi-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How do you track performance?</Label>
              <RadioGroup 
                value={formData.performanceTracking} 
                onValueChange={(value) => handleInputChange('performanceTracking', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" />
                  <Label htmlFor="manual">Manual tracking with spreadsheets</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="basic-tools" id="basic-tools" />
                  <Label htmlFor="basic-tools">Basic tools and dashboards</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="integrated" id="integrated" />
                  <Label htmlFor="integrated">Integrated systems with reporting</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced">Advanced analytics and real-time monitoring</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What areas do you want to improve? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {improvementAreasOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`improvement-${option}`}
                      checked={formData.improvementAreas.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('improvementAreas', option, checked as boolean)}
                    />
                    <Label htmlFor={`improvement-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What outcomes do you expect? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {expectedOutcomesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`outcome-${option}`}
                      checked={formData.expectedOutcomes.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('expectedOutcomes', option, checked as boolean)}
                    />
                    <Label htmlFor={`outcome-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="timeline">Implementation Timeline</Label>
              <Select value={formData.timeline} onValueChange={(value) => handleInputChange('timeline', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate (1-3 months)</SelectItem>
                  <SelectItem value="short-term">Short-term (3-6 months)</SelectItem>
                  <SelectItem value="medium-term">Medium-term (6-12 months)</SelectItem>
                  <SelectItem value="long-term">Long-term (12+ months)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="budget">Budget Range</Label>
              <Select value={formData.budget} onValueChange={(value) => handleInputChange('budget', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-10k">Under $10K</SelectItem>
                  <SelectItem value="10k-50k">$10K - $50K</SelectItem>
                  <SelectItem value="50k-100k">$50K - $100K</SelectItem>
                  <SelectItem value="100k-500k">$100K - $500K</SelectItem>
                  <SelectItem value="over-500k">Over $500K</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="specificChallenges">Specific Challenges or Pain Points</Label>
              <Textarea
                id="specificChallenges"
                value={formData.specificChallenges}
                onChange={(e) => handleInputChange('specificChallenges', e.target.value)}
                placeholder="Describe any specific operational challenges you're facing..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="additionalRequirements">Additional Requirements or Information</Label>
              <Textarea
                id="additionalRequirements"
                value={formData.additionalRequirements}
                onChange={(e) => handleInputChange('additionalRequirements', e.target.value)}
                placeholder="Any other information that would help us understand your operational needs..."
                rows={4}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
          <Settings className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Operations Assessment</CardTitle>
        <CardDescription className="text-lg">
          Help us understand your operational needs and challenges to provide tailored recommendations
        </CardDescription>
        
        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-2 mt-6">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full ${
                i + 1 <= currentStep ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Step {currentStep} of {totalSteps}
        </p>
      </CardHeader>

      <CardContent>
        {renderStep()}

        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </Button>

          {currentStep === totalSteps ? (
            <Button
              onClick={handleSubmit}
              disabled={isProcessing}
              className="flex items-center space-x-2"
            >
              {isProcessing ? 'Processing...' : 'Complete Assessment'}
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
      </CardContent>
    </Card>
  );
};

export default OperationsSurvey;