import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Heart, Users, X } from 'lucide-react';
import type { RecruitmentStepProps } from '@/types/recruitment';

interface CompanyCultureStepProps extends RecruitmentStepProps {}

const WORK_ENVIRONMENTS = [
  'Fast-paced startup',
  'Established corporate',
  'Collaborative team-focused',
  'Independent/autonomous',
  'Innovation-driven',
  'Process-oriented',
  'Customer-centric',
  'Data-driven',
  'Creative/design-focused',
  'Results-oriented',
  'Learning-focused',
  'Flexible/adaptive'
];

const COMPANY_VALUES = [
  'Innovation',
  'Integrity',
  'Collaboration',
  'Excellence',
  'Customer Focus',
  'Diversity & Inclusion',
  'Sustainability',
  'Transparency',
  'Accountability',
  'Growth Mindset',
  'Work-Life Balance',
  'Quality',
  'Continuous Learning',
  'Entrepreneurship',
  'Social Impact',
  'Employee Wellbeing'
];

const TEAM_SIZES = [
  '1-2 people',
  '3-5 people',
  '6-10 people',
  '11-20 people',
  '21-50 people',
  '50+ people'
];

const REPORTING_STRUCTURES = [
  'Direct report to founder/CEO',
  'Direct report to department head',
  'Report to team lead/manager',
  'Matrixed reporting structure',
  'Flat organizational structure',
  'Traditional hierarchical structure'
];

const CompanyCultureStep: React.FC<CompanyCultureStepProps> = ({
  formData,
  updateFormData,
  errors
}) => {
  const handleValueToggle = (value: string) => {
    const currentValues = formData.companyValues || [];
    if (currentValues.includes(value)) {
      updateFormData({
        companyValues: currentValues.filter(v => v !== value)
      });
    } else {
      updateFormData({
        companyValues: [...currentValues, value]
      });
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
          <Heart className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Company Culture & Environment</CardTitle>
        <p className="text-muted-foreground">
          Help candidates understand your workplace culture and team dynamics
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Work Environment */}
        <div className="space-y-2">
          <Label htmlFor="workEnvironment" className="text-base font-semibold">
            Work Environment *
          </Label>
          <Select 
            value={formData.workEnvironment} 
            onValueChange={(value) => updateFormData({ workEnvironment: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select the work environment that best describes your company" />
            </SelectTrigger>
            <SelectContent>
              {WORK_ENVIRONMENTS.map((env) => (
                <SelectItem key={env} value={env}>
                  {env}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.workEnvironment && (
            <p className="text-sm text-destructive">{errors.workEnvironment}</p>
          )}
        </div>

        {/* Company Values */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">
            Core Company Values *
          </Label>
          <p className="text-sm text-muted-foreground">
            Select the values that best represent your company culture (choose 3-6):
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {COMPANY_VALUES.map((value) => (
              <div
                key={value}
                className={`
                  p-3 rounded-lg border-2 cursor-pointer transition-all
                  ${formData.companyValues?.includes(value)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-muted hover:border-muted-foreground'
                  }
                `}
                onClick={() => handleValueToggle(value)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{value}</span>
                  {formData.companyValues?.includes(value) && (
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* Selected Values Summary */}
          {formData.companyValues && formData.companyValues.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Selected Values ({formData.companyValues.length}):</p>
              <div className="flex flex-wrap gap-2">
                {formData.companyValues.map((value) => (
                  <Badge key={value} variant="default" className="flex items-center gap-1">
                    {value}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleValueToggle(value);
                      }}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {errors.companyValues && (
            <p className="text-sm text-destructive">{errors.companyValues}</p>
          )}
        </div>

        {/* Team Size */}
        <div className="space-y-2">
          <Label htmlFor="teamSize" className="text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team Size
          </Label>
          <Select 
            value={formData.teamSize} 
            onValueChange={(value) => updateFormData({ teamSize: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select the size of the immediate team this person will join" />
            </SelectTrigger>
            <SelectContent>
              {TEAM_SIZES.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Size of the immediate team or department the new hire will be part of
          </p>
        </div>

        {/* Reporting Structure */}
        <div className="space-y-2">
          <Label htmlFor="reportingStructure" className="text-base font-semibold">
            Reporting Structure
          </Label>
          <Select 
            value={formData.reportingStructure} 
            onValueChange={(value) => updateFormData({ reportingStructure: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select the reporting structure for this position" />
            </SelectTrigger>
            <SelectContent>
              {REPORTING_STRUCTURES.map((structure) => (
                <SelectItem key={structure} value={structure}>
                  {structure}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Culture Description */}
        <div className="space-y-2">
          <Label htmlFor="cultureDescription" className="text-base font-semibold">
            Company Culture Description
          </Label>
          <Textarea
            id="cultureDescription"
            placeholder="Describe your company culture in detail. What makes your workplace unique? What's the day-to-day atmosphere like? How do teams collaborate?"
            value={formData.additionalRequirements} // Using existing field for culture description
            onChange={(e) => updateFormData({ additionalRequirements: e.target.value })}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            Help candidates understand what it's really like to work at your company
          </p>
        </div>

        {/* Growth & Development */}
        <div className="space-y-2">
          <Label htmlFor="growthOpportunities" className="text-base font-semibold">
            Growth & Development Opportunities
          </Label>
          <Textarea
            id="growthOpportunities"
            placeholder="Describe career growth opportunities, learning and development programs, mentorship, training budgets, conference attendance, etc."
            value={formData.specialConsiderations} // Using existing field for growth description
            onChange={(e) => updateFormData({ specialConsiderations: e.target.value })}
            rows={3}
          />
        </div>

        {/* Culture Summary */}
        {(formData.workEnvironment || (formData.companyValues && formData.companyValues.length > 0)) && (
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Culture Summary
            </h4>
            <div className="space-y-1 text-sm">
              {formData.workEnvironment && (
                <p><strong>Environment:</strong> {formData.workEnvironment}</p>
              )}
              {formData.companyValues && formData.companyValues.length > 0 && (
                <p><strong>Core Values:</strong> {formData.companyValues.join(', ')}</p>
              )}
              {formData.teamSize && (
                <p><strong>Team Size:</strong> {formData.teamSize}</p>
              )}
              {formData.reportingStructure && (
                <p><strong>Reports To:</strong> {formData.reportingStructure}</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CompanyCultureStep;