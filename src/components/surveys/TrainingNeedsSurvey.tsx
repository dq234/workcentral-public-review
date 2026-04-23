import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ChevronLeft, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { useAssessments } from '@/hooks/useAssessments';
import AssessmentResults from './AssessmentResults';

interface TrainingNeedsSurveyProps {
  onComplete: (data: any) => void;
}

const TrainingNeedsSurvey: React.FC<TrainingNeedsSurveyProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    // Company Information
    companyName: '',
    industry: '',
    companySize: '',
    
    // Training Focus Areas
    skillGaps: [] as string[],
    performanceIssues: [] as string[],
    trainingObjectives: [] as string[],
    
    // Current State
    currentTrainingPrograms: '',
    trainingBudget: '',
    previousTrainingEffectiveness: '',
    
    // Target Audience
    targetDepartments: [] as string[],
    employeeLevels: [] as string[],
    urgencyLevel: '',
    
    // Learning Preferences
    preferredTrainingMethods: [] as string[],
    trainingDuration: '',
    schedulePreferences: [] as string[],
    
    // Success Metrics
    successMetrics: [] as string[],
    expectedOutcomes: '',
    additionalRequirements: ''
  });

  const totalSteps = 6;

  const skillGapsOptions = [
    'Technical Skills',
    'Leadership & Management',
    'Communication',
    'Digital Literacy',
    'Customer Service',
    'Sales & Marketing',
    'Data Analysis',
    'Project Management',
    'Problem Solving',
    'Time Management',
    'Compliance & Regulations',
    'Industry-Specific Skills'
  ];

  const performanceIssuesOptions = [
    'Low Productivity',
    'Quality Issues',
    'Customer Complaints',
    'High Turnover',
    'Poor Team Collaboration',
    'Missed Deadlines',
    'Safety Incidents',
    'Compliance Issues',
    'Innovation Gaps',
    'Technology Adoption'
  ];

  const trainingObjectivesOptions = [
    'Improve Job Performance',
    'Career Development',
    'Compliance Requirements',
    'New Technology Adoption',
    'Process Improvement',
    'Leadership Development',
    'Team Building',
    'Innovation & Creativity',
    'Customer Satisfaction',
    'Cost Reduction'
  ];

  const departmentOptions = [
    'Sales',
    'Marketing',
    'Operations',
    'Customer Service',
    'HR',
    'Finance',
    'IT',
    'Manufacturing',
    'Quality Assurance',
    'Management',
    'R&D',
    'All Departments'
  ];

  const employeeLevelOptions = [
    'Entry Level',
    'Mid-Level',
    'Senior Level',
    'Management',
    'Executive',
    'All Levels'
  ];

  const trainingMethodOptions = [
    'In-Person Workshops',
    'Online Courses',
    'Mentoring Programs',
    'On-the-Job Training',
    'External Seminars',
    'E-Learning Modules',
    'Blended Learning',
    'Microlearning',
    'Simulation Training',
    'Peer Learning'
  ];

  const schedulePreferenceOptions = [
    'During Work Hours',
    'After Work Hours',
    'Weekends',
    'Flexible Schedule',
    'Intensive Sessions',
    'Gradual Learning',
    'Self-Paced'
  ];

  const successMetricsOptions = [
    'Performance Improvement',
    'Skill Assessment Scores',
    'Employee Satisfaction',
    'Productivity Metrics',
    'Quality Improvements',
    'Customer Feedback',
    'Retention Rates',
    'Promotion Rates',
    'Certification Achievements',
    'ROI Measurement'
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

  const { processAssessment, isProcessing } = useAssessments();
  const [assessmentResults, setAssessmentResults] = useState(null);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const result = await processAssessment({
        surveyType: 'training_needs',
        surveyData: formData
      });
      
      if (result) {
        setAssessmentResults(result.results);
        toast.success('Training needs analysis completed successfully!');
        onComplete(result);
      }
    } catch (error) {
      toast.error('Error submitting training needs analysis');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (assessmentResults) {
    return (
      <AssessmentResults
        results={assessmentResults}
        surveyType="training_needs"
        onStartNew={() => {
          setAssessmentResults(null);
          setCurrentStep(1);
          setFormData({
            companyName: '', industry: '', companySize: '',
            skillGaps: [], performanceIssues: [], trainingObjectives: [],
            currentTrainingPrograms: '', trainingBudget: '', previousTrainingEffectiveness: '',
            targetDepartments: [], employeeLevels: [], urgencyLevel: '',
            preferredTrainingMethods: [], trainingDuration: '', schedulePreferences: [],
            successMetrics: [], expectedOutcomes: '', additionalRequirements: ''
          });
        }}
      />
    );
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
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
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
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What skill gaps have you identified? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {skillGapsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`skillGap-${option}`}
                      checked={formData.skillGaps.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('skillGaps', option, checked as boolean)}
                    />
                    <Label htmlFor={`skillGap-${option}`} className="text-sm">{option}</Label>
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
                      id={`performance-${option}`}
                      checked={formData.performanceIssues.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('performanceIssues', option, checked as boolean)}
                    />
                    <Label htmlFor={`performance-${option}`} className="text-sm">{option}</Label>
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
              <Label className="text-base font-medium">What are your primary training objectives? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {trainingObjectivesOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`objective-${option}`}
                      checked={formData.trainingObjectives.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('trainingObjectives', option, checked as boolean)}
                    />
                    <Label htmlFor={`objective-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="currentPrograms">Describe your current training programs (if any)</Label>
              <Textarea
                id="currentPrograms"
                value={formData.currentTrainingPrograms}
                onChange={(e) => handleInputChange('currentTrainingPrograms', e.target.value)}
                placeholder="Describe existing training initiatives, their effectiveness, and any gaps..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="trainingBudget">What is your training budget range?</Label>
              <Select value={formData.trainingBudget} onValueChange={(value) => handleInputChange('trainingBudget', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under-5k">Under $5,000</SelectItem>
                  <SelectItem value="5k-15k">$5,000 - $15,000</SelectItem>
                  <SelectItem value="15k-50k">$15,000 - $50,000</SelectItem>
                  <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
                  <SelectItem value="over-100k">Over $100,000</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Which departments need training? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {departmentOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`department-${option}`}
                      checked={formData.targetDepartments.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('targetDepartments', option, checked as boolean)}
                    />
                    <Label htmlFor={`department-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">Which employee levels need training? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {employeeLevelOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`level-${option}`}
                      checked={formData.employeeLevels.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('employeeLevels', option, checked as boolean)}
                    />
                    <Label htmlFor={`level-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">How urgent is this training need?</Label>
              <RadioGroup 
                value={formData.urgencyLevel} 
                onValueChange={(value) => handleInputChange('urgencyLevel', value)}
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

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">What training methods do you prefer? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {trainingMethodOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`method-${option}`}
                      checked={formData.preferredTrainingMethods.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('preferredTrainingMethods', option, checked as boolean)}
                    />
                    <Label htmlFor={`method-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="trainingDuration">Preferred training duration per session</Label>
              <Select value={formData.trainingDuration} onValueChange={(value) => handleInputChange('trainingDuration', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30min">30 minutes</SelectItem>
                  <SelectItem value="1hour">1 hour</SelectItem>
                  <SelectItem value="2hours">2 hours</SelectItem>
                  <SelectItem value="half-day">Half day (4 hours)</SelectItem>
                  <SelectItem value="full-day">Full day (10 hours)</SelectItem>
                  <SelectItem value="multi-day">Multi-day program</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-base font-medium">When would you prefer to schedule training? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {schedulePreferenceOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`schedule-${option}`}
                      checked={formData.schedulePreferences.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('schedulePreferences', option, checked as boolean)}
                    />
                    <Label htmlFor={`schedule-${option}`} className="text-sm">{option}</Label>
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
              <Label className="text-base font-medium">How will you measure training success? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {successMetricsOptions.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <Checkbox
                      id={`metric-${option}`}
                      checked={formData.successMetrics.includes(option)}
                      onCheckedChange={(checked) => handleArrayChange('successMetrics', option, checked as boolean)}
                    />
                    <Label htmlFor={`metric-${option}`} className="text-sm">{option}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="expectedOutcomes">What specific outcomes do you expect from the training?</Label>
              <Textarea
                id="expectedOutcomes"
                value={formData.expectedOutcomes}
                onChange={(e) => handleInputChange('expectedOutcomes', e.target.value)}
                placeholder="Describe the specific improvements or changes you expect to see..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="additionalRequirements">Any additional requirements or considerations?</Label>
              <Textarea
                id="additionalRequirements"
                value={formData.additionalRequirements}
                onChange={(e) => handleInputChange('additionalRequirements', e.target.value)}
                placeholder="Mention any special requirements, constraints, or preferences..."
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
          <GraduationCap className="h-8 w-8 text-primary" />
          <CardTitle className="text-2xl">Training Needs Analysis Survey</CardTitle>
        </div>
        <CardDescription>
          Step {currentStep} of {totalSteps}: Help us understand your training requirements
        </CardDescription>
        
        {/* Progress Bar */}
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
              {isSubmitting ? 'Analyzing...' : 'Complete Analysis'}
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

export default TrainingNeedsSurvey;