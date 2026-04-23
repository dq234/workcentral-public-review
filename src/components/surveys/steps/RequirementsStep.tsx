import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, FileText } from 'lucide-react';
import { Combobox } from '@/components/ui/combobox';
import type { RecruitmentStepProps } from '@/types/recruitment';

interface RequirementsStepProps extends RecruitmentStepProps {
  availableSkills?: string[];
}

const EXPERIENCE_LEVELS = [
  { value: '0-1', label: 'Entry Level (0-1 years)' },
  { value: '2-3', label: 'Junior (2-3 years)' },
  { value: '4-6', label: 'Mid-level (4-6 years)' },
  { value: '7-10', label: 'Senior (7-10 years)' },
  { value: '10+', label: 'Expert (10+ years)' }
];

const EDUCATION_LEVELS = [
  'High School',
  'Associate Degree',
  'Bachelor\'s Degree',
  'Master\'s Degree',
  'PhD/Doctorate',
  'Professional Certification',
  'Bootcamp/Trade School',
  'No formal education required'
];

const DEFAULT_SKILLS_BY_DEPARTMENT = {
  'Technology': ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Docker', 'Git', 'SQL'],
  'Marketing': ['Digital Marketing', 'SEO/SEM', 'Google Analytics', 'Content Marketing', 'Social Media', 'Adobe Creative Suite'],
  'Sales': ['CRM Management', 'Lead Generation', 'Negotiation', 'Customer Relationship Management', 'Salesforce'],
  'Finance': ['Financial Analysis', 'Excel', 'QuickBooks', 'Financial Modeling', 'Budgeting', 'Compliance'],
  'Operations': ['Project Management', 'Process Improvement', 'Logistics', 'Supply Chain Management', 'Quality Assurance'],
  'HR': ['Talent Acquisition', 'Employee Relations', 'HRIS', 'Performance Management', 'Compliance'],
  'Design': ['Adobe Creative Suite', 'Figma', 'UI/UX Design', 'Prototyping', 'Design Systems', 'User Research'],
  'Legal': ['Contract Law', 'Compliance', 'Legal Research', 'Regulatory Affairs', 'Risk Management']
};

const RequirementsStep: React.FC<RequirementsStepProps> = ({
  formData,
  updateFormData,
  errors,
  availableSkills = []
}) => {
  const departmentSkills = formData.department 
    ? DEFAULT_SKILLS_BY_DEPARTMENT[formData.department as keyof typeof DEFAULT_SKILLS_BY_DEPARTMENT] || []
    : [];

  const suggestedSkills = [...departmentSkills, ...availableSkills]
    .filter((skill, index, arr) => arr.indexOf(skill) === index)
    .slice(0, 10);

  const handleSkillAdd = (skill: string) => {
    if (skill.trim() && !formData.requiredSkills.includes(skill.trim())) {
      updateFormData({
        requiredSkills: [...formData.requiredSkills, skill.trim()]
      });
    }
  };

  const handleSkillRemove = (skillToRemove: string) => {
    updateFormData({
      requiredSkills: formData.requiredSkills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleSkillKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = e.target as HTMLInputElement;
      handleSkillAdd(target.value);
      target.value = '';
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Position Requirements</CardTitle>
        <p className="text-muted-foreground">
          Define the skills, experience, and qualifications needed for this role
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Required Skills */}
        <div className="space-y-3">
          <Label htmlFor="requiredSkills" className="text-base font-semibold">
            Required Skills & Technologies *
          </Label>
          
          {/* Suggested Skills */}
          {suggestedSkills.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Suggested skills for {formData.department}:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedSkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => handleSkillAdd(skill)}
                  >
                    + {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Add Skills Input */}
          <div>
            <Input
              placeholder="Type a skill and press Enter to add"
              onKeyPress={handleSkillKeyPress}
              className="mb-2"
            />
            <p className="text-xs text-muted-foreground">
              Press Enter after typing each skill, or click suggested skills above
            </p>
          </div>

          {/* Selected Skills */}
          {formData.requiredSkills.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Selected Skills:</p>
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="default" className="flex items-center gap-1">
                    {skill}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => handleSkillRemove(skill)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {errors.requiredSkills && (
            <p className="text-sm text-destructive">{errors.requiredSkills}</p>
          )}
        </div>

        {/* Experience Years */}
        <div className="space-y-2">
          <Label htmlFor="experienceYears" className="text-base font-semibold">
            Years of Experience Required *
          </Label>
          <Select 
            value={formData.experienceYears} 
            onValueChange={(value) => updateFormData({ experienceYears: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select experience level" />
            </SelectTrigger>
            <SelectContent>
              {EXPERIENCE_LEVELS.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.experienceYears && (
            <p className="text-sm text-destructive">{errors.experienceYears}</p>
          )}
        </div>

        {/* Education */}
        <div className="space-y-2">
          <Label htmlFor="education" className="text-base font-semibold">
            Education Requirements
          </Label>
          <Select 
            value={formData.education} 
            onValueChange={(value) => updateFormData({ education: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select minimum education level" />
            </SelectTrigger>
            <SelectContent>
              {EDUCATION_LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Certifications */}
        <div className="space-y-2">
          <Label htmlFor="certifications" className="text-base font-semibold">
            Required Certifications
          </Label>
          <Textarea
            id="certifications"
            placeholder="List any required professional certifications, licenses, or industry qualifications..."
            value={formData.certifications}
            onChange={(e) => updateFormData({ certifications: e.target.value })}
            rows={3}
          />
          <p className="text-xs text-muted-foreground">
            Examples: PMP, AWS Certified, CPA, Bar Admission, etc.
          </p>
        </div>

        {/* Additional Requirements */}
        <div className="space-y-2">
          <Label htmlFor="additionalRequirements" className="text-base font-semibold">
            Additional Requirements
          </Label>
          <Textarea
            id="additionalRequirements"
            placeholder="Any other specific requirements, preferences, or nice-to-have qualifications..."
            value={formData.additionalRequirements}
            onChange={(e) => updateFormData({ additionalRequirements: e.target.value })}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            Include language requirements, travel expectations, security clearances, physical requirements, etc.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RequirementsStep;