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
import { toast } from 'sonner';

interface OperationsAssessmentSurveyProps {
  onComplete: (data: any) => void;
}

const OperationsAssessmentSurvey: React.FC<OperationsAssessmentSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    // Company Information
    companyName: '',
    industry: '',
    companySize: '',
    
    // Current Operations
    businessModel: '',
    keyOperations: [] as string[],
    operationalChallenges: [] as string[],
    
    // Process Assessment
    processMaturity: '',
    automationLevel: '',
    qualityManagement: '',
    
    // Performance Metrics
    currentMetrics: [] as string[],
    performanceIssues: [] as string[],
    improvementAreas: [] as string[],
    
    // Technology & Systems
    currentSystems: [] as string[],
    systemIntegration: '',
    technologyNeeds: [] as string[],
    
    // Goals & Priorities
    operationalGoals: [] as string[],
    timeframe: '',
    budget: '',
    expectedOutcomes: '',
    additionalInfo: ''
  });

  const totalSteps = 6;

  const keyOperationsOptions = [
    'Manufacturing',
    'Supply Chain Management',
    'Customer Service',
    'Sales & Marketing',
    'Financial Management',
    'Human Resources',
    'Quality Control',
    'Inventory Management',
    'Project Management',
    'IT Operations',
    'Facilities Management',
    'Compliance & Regulatory'
  ];

  const operationalChallengesOptions = [
    'High Operating Costs',
    'Process Inefficiencies',
    'Quality Issues',
    'Long Lead Times',
    'Poor Communication',
    'Manual Processes',
    'Lack of Visibility',
    'Resource Constraints',
    'Regulatory Compliance',
    'System Integration Issues',
    'Staff Productivity',
    'Customer Complaints'
  ];

  const currentMetricsOptions = [
    'Revenue & Profitability',
    'Customer Satisfaction',
    'Process Cycle Time',
    'Quality Metrics',
    'Productivity Measures',
    'Cost per Unit',
    'On-time Delivery',
    'Employee Efficiency',
    'Inventory Turnover',
    'Defect Rates',
    'Resource Utilization',
    'Compliance Metrics'
  ];

  const performanceIssuesOptions = [
    'Missed Deadlines',
    'Budget Overruns',
    'Quality Problems',
    'Customer Complaints',
    'Low Productivity',
    'High Error Rates',
    'Resource Waste',
    'Communication Gaps',
    'Process Bottlenecks',
    'System Downtime',
    'Compliance Issues',
    'Staff Turnover'
  ];

  const improvementAreasOptions = [
    'Process Automation',
    'Quality Management',
    'Cost Reduction',
    'Time Management',
    'Resource Optimization',
    'Communication',
    'Training & Development',
    'Technology Upgrade',
    'Performance Monitoring',
    'Customer Experience',
    'Supplier Management',
    'Risk Management'
  ];

  const currentSystemsOptions = [
    'ERP System',
    'CRM Software',
    'Project Management Tools',
    'Inventory Management',
    'Quality Management System',
    'Financial Software',
    'HR Management System',
    'Document Management',
    'Communication Tools',
    'Analytics Platform',
    'Custom Applications',
    'Manual/Paper-based'
  ];

  const technologyNeedsOptions = [
    'Process Automation',
    'Data Analytics',
    'Mobile Solutions',
    'Cloud Migration',
    'System Integration',
    'Real-time Monitoring',
    'AI/Machine Learning',
    'IoT Implementation',
    'Digital Transformation',
    'Workflow Management',
    'Business Intelligence',
    'Security Enhancement'
  ];

  const operationalGoalsOptions = [
    'Reduce Operating Costs',
    'Improve Quality',
    'Increase Efficiency',
    'Enhance Customer Satisfaction',
    'Accelerate Delivery',
    'Reduce Errors',
    'Improve Compliance',
    'Scale Operations',
    'Enhance Visibility',
    'Optimize Resources',
    'Improve Communication',
    'Enable Growth'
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
    setIsSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success('Operations assessment completed successfully!');
      onComplete(formData);
    } catch (error) {
      toast.error('Error submitting operations assessment');
    } finally {
      setIsSubmitting(false);
    }
  };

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
              <Label htmlFor="businessModel">Business Model</Label>
              <Select value={formData.businessModel} onValueChange={(value) => handleInputChange('businessModel', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select business model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="b2b">B2B (Business to Business)</SelectItem>
                  <SelectItem value="b2c">B2C (Business to Consumer)</SelectItem>
                  <SelectItem value="b2b2c">B2B2C (Business to Business to Consumer)</SelectItem>
                  <SelectItem value="marketplace">Marketplace</SelectItem>
                  <SelectItem value="saas">SaaS (Software as a Service)</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What are your key operational areas? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {keyOperationsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`operation-${option}`}
                      checked={formData.keyOperations.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('keyOperations', option, checked as boolean)}
                    />
                    <Label htmlFor={`operation-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What operational challenges are you facing? (Select all that apply)</Label>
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
              <Label className="text-base font-medium">How mature are your business processes?</Label>
              <RadioGroup 
                value={formData.processMaturity} 
                onValueChange={(value) => handleInputChange('processMaturity', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="ad-hoc" id="ad-hoc" />
                  <Label htmlFor="ad-hoc">Ad-hoc - Processes are informal and undocumented</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="defined" id="defined" />
                  <Label htmlFor="defined">Defined - Basic processes documented</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standardized" id="standardized" />
                  <Label htmlFor="standardized">Standardized - Consistent documented processes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="managed" id="managed" />
                  <Label htmlFor="managed">Managed - Monitored and controlled processes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="optimized" id="optimized" />
                  <Label htmlFor="optimized">Optimized - Continuously improved processes</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">What is your current level of automation?</Label>
              <RadioGroup 
                value={formData.automationLevel} 
                onValueChange={(value) => handleInputChange('automationLevel', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" />
                  <Label htmlFor="manual">Mostly manual - Little to no automation</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="basic" id="basic" />
                  <Label htmlFor="basic">Basic automation - Some repetitive tasks automated</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderate" id="moderate" />
                  <Label htmlFor="moderate">Moderate automation - Key processes automated</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced">Advanced automation - Most processes automated</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">How do you manage quality?</Label>
              <RadioGroup 
                value={formData.qualityManagement} 
                onValueChange={(value) => handleInputChange('qualityManagement', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="informal" id="informal" />
                  <Label htmlFor="informal">Informal - No formal quality system</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="basic-checks" id="basic-checks" />
                  <Label htmlFor="basic-checks">Basic checks - Simple quality controls</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="structured" id="structured" />
                  <Label htmlFor="structured">Structured system - Documented quality processes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="certified" id="certified" />
                  <Label htmlFor="certified">Certified system - ISO or industry standard</Label>
                </div>
              </RadioGroup>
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
              <Label className="text-base font-medium">What performance issues are you experiencing? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {performanceIssuesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`issue-${option}`}
                      checked={formData.performanceIssues.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('performanceIssues', option, checked as boolean)}
                    />
                    <Label htmlFor={`issue-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">What areas need improvement? (Select all that apply)</Label>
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
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What systems/tools do you currently use? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {currentSystemsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`system-${option}`}
                      checked={formData.currentSystems.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('currentSystems', option, checked as boolean)}
                    />
                    <Label htmlFor={`system-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How well integrated are your systems?</Label>
              <RadioGroup 
                value={formData.systemIntegration} 
                onValueChange={(value) => handleInputChange('systemIntegration', value)}
                className="mt-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="isolated" id="isolated" />
                  <Label htmlFor="isolated">Isolated - Systems work independently</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="partially" id="partially" />
                  <Label htmlFor="partially">Partially integrated - Some data sharing</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="well-integrated" id="well-integrated" />
                  <Label htmlFor="well-integrated">Well integrated - Most systems connected</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fully-integrated" id="fully-integrated" />
                  <Label htmlFor="fully-integrated">Fully integrated - Seamless data flow</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">What technology needs do you have? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {technologyNeedsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tech-${option}`}
                      checked={formData.technologyNeeds.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('technologyNeeds', option, checked as boolean)}
                    />
                    <Label htmlFor={`tech-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What are your operational goals? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {operationalGoalsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`goal-${option}`}
                      checked={formData.operationalGoals.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('operationalGoals', option, checked as boolean)}
                    />
                    <Label htmlFor={`goal-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="timeframe">What is your timeframe for improvements?</Label>
              <Select value={formData.timeframe} onValueChange={(value) => handleInputChange('timeframe', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timeframe" />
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
              <Label htmlFor="budget">What is your budget for operational improvements?</Label>
              <Select value={formData.budget} onValueChange={(value) => handleInputChange('budget', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-10k">Under $10,000</SelectItem>
                  <SelectItem value="10k-50k">$10,000 - $50,000</SelectItem>
                  <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
                  <SelectItem value="100k-500k">$100,000 - $500,000</SelectItem>
                  <SelectItem value="over-500k">Over $500,000</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="expectedOutcomes">What specific outcomes do you expect?</Label>
              <Textarea
                id="expectedOutcomes"
                value={formData.expectedOutcomes}
                onChange={(e) => handleInputChange('expectedOutcomes', e.target.value)}
                placeholder="Describe the specific improvements or results you want to achieve..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="additionalInfo">Any additional information or requirements?</Label>
              <Textarea
                id="additionalInfo"
                value={formData.additionalInfo}
                onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                placeholder="Share any other relevant details about your operations..."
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
          <Settings className="h-8 w-8 text-primary" />
          <CardTitle className="text-2xl">Operations Assessment Survey</CardTitle>
        </div>
        <CardDescription>
          Step {currentStep} of {totalSteps}: Help us understand your operational needs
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
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Analyzing...' : 'Complete Assessment'}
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

export default OperationsAssessmentSurvey;