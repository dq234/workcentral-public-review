import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Target, TrendingUp, X } from 'lucide-react';
import type { RecruitmentStepProps, RecruitmentSurveyData, RecruitmentArrayField } from '@/types/recruitment';

interface ChallengesStepProps extends RecruitmentStepProps {}

const COMMON_HIRING_CHALLENGES = [
  'Finding qualified candidates',
  'Competitive salary expectations',
  'Long time-to-hire',
  'Candidate ghosting/drop-offs',
  'Lack of industry experience',
  'Remote work preferences',
  'Skill gaps in the market',
  'Budget constraints',
  'Competing with larger companies',
  'Location/relocation issues',
  'Cultural fit concerns',
  'Limited employer brand recognition',
  'Technical assessment challenges',
  'Diversity hiring goals',
  'Senior-level scarcity'
];

const CANDIDATE_PREFERENCES = [
  'Industry experience required',
  'Startup experience preferred',
  'Enterprise experience preferred',
  'Local candidates only',
  'Open to remote candidates',
  'Recent graduates welcome',
  'Career changers considered',
  'Freelance/contract background OK',
  'Leadership experience required',
  'Hands-on technical skills',
  'Strategic thinking ability',
  'Cross-functional collaboration',
  'Client-facing experience',
  'Bilingual/multilingual',
  'Previous management experience'
];

const SUCCESS_METRICS = [
  'Time to productivity',
  'Performance in first 90 days',
  'Cultural fit assessment',
  'Team integration',
  'Goal achievement',
  'Client satisfaction',
  'Process improvements',
  'Knowledge sharing',
  'Innovation contributions',
  'Retention after 1 year',
  'Skills development',
  'Leadership potential',
  'Cross-team collaboration',
  'Problem-solving ability',
  'Adaptability to change'
];

const ChallengesStep: React.FC<ChallengesStepProps> = ({
  formData,
  updateFormData,
  errors
}) => {
  const handleArrayFieldToggle = (field: RecruitmentArrayField, value: string) => {
    const currentArray = (formData[field] as string[]) || [];
    if (currentArray.includes(value)) {
      updateFormData({
        [field]: currentArray.filter(item => item !== value)
      });
    } else {
      updateFormData({
        [field]: [...currentArray, value]
      });
    }
  };

  const renderCheckboxSection = (
    title: string,
    description: string,
    fieldName: RecruitmentArrayField,
    options: string[],
    icon: React.ReactNode
  ) => {
    const selectedItems = (formData[fieldName] as string[]) || [];
    
    return (
      <div className="space-y-3">
        <Label className="text-base font-semibold flex items-center gap-2">
          {icon}
          {title}
        </Label>
        <p className="text-sm text-muted-foreground">
          {description}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {options.map((option) => (
            <div key={option} className="flex items-center space-x-2">
              <Checkbox
                id={`${fieldName}-${option}`}
                checked={selectedItems.includes(option)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    handleArrayFieldToggle(fieldName, option);
                  } else {
                    handleArrayFieldToggle(fieldName, option);
                  }
                }}
              />
              <Label 
                htmlFor={`${fieldName}-${option}`} 
                className="cursor-pointer text-sm"
              >
                {option}
              </Label>
            </div>
          ))}
        </div>
        
        {/* Selected items summary */}
        {selectedItems.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Selected ({selectedItems.length}):</p>
            <div className="flex flex-wrap gap-2">
              {selectedItems.map((item) => (
                <Badge key={item} variant="outline" className="flex items-center gap-1">
                  {item}
                  <X
                    className="h-3 w-3 cursor-pointer hover:text-destructive"
                    onClick={() => handleArrayFieldToggle(fieldName, item)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {errors[fieldName] && (
          <p className="text-sm text-destructive">{errors[fieldName]}</p>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
          <Target className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Challenges & Success Metrics</CardTitle>
        <p className="text-muted-foreground">
          Help us understand your hiring challenges and how you define success
        </p>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Hiring Challenges */}
        {renderCheckboxSection(
          "Current Hiring Challenges",
          "What challenges are you facing in your current hiring process? (Select all that apply)",
          "hiringChallenges",
          COMMON_HIRING_CHALLENGES,
          <Target className="h-4 w-4" />
        )}

        {/* Candidate Preferences */}
        {renderCheckboxSection(
          "Candidate Preferences",
          "What are your preferences for the ideal candidate? (Select all that apply)",
          "candidatePreferences", 
          CANDIDATE_PREFERENCES,
          <TrendingUp className="h-4 w-4" />
        )}

        {/* Success Metrics */}
        {renderCheckboxSection(
          "Success Metrics",
          "How will you measure the success of the new hire in their first year? (Select all that apply)",
          "successMetrics",
          SUCCESS_METRICS,
          <TrendingUp className="h-4 w-4" />
        )}

        {/* Additional Context */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="additionalChallenges" className="text-base font-semibold">
              Additional Challenges or Context
            </Label>
            <Textarea
              id="additionalChallenges"
              placeholder="Describe any specific challenges, unique requirements, or additional context that would help us better understand your hiring needs..."
              value={formData.additionalRequirements}
              onChange={(e) => updateFormData({ additionalRequirements: e.target.value })}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="successDefinition" className="text-base font-semibold">
              Definition of Success
            </Label>
            <Textarea
              id="successDefinition"
              placeholder="In your own words, describe what success looks like for this role in the first 6-12 months. What would make this hire a 'home run'?"
              value={formData.specialConsiderations}
              onChange={(e) => updateFormData({ specialConsiderations: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        {/* Summary */}
        {(formData.hiringChallenges?.length > 0 || formData.candidatePreferences?.length > 0 || formData.successMetrics?.length > 0) && (
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Target className="h-4 w-4" />
              Summary
            </h4>
            <div className="space-y-2 text-sm">
              {formData.hiringChallenges?.length > 0 && (
                <div>
                  <strong>Key Challenges ({formData.hiringChallenges.length}):</strong>
                  <p className="text-muted-foreground">{formData.hiringChallenges.slice(0, 3).join(', ')}{formData.hiringChallenges.length > 3 && '...'}</p>
                </div>
              )}
              {formData.candidatePreferences?.length > 0 && (
                <div>
                  <strong>Candidate Preferences ({formData.candidatePreferences.length}):</strong>
                  <p className="text-muted-foreground">{formData.candidatePreferences.slice(0, 3).join(', ')}{formData.candidatePreferences.length > 3 && '...'}</p>
                </div>
              )}
              {formData.successMetrics?.length > 0 && (
                <div>
                  <strong>Success Metrics ({formData.successMetrics.length}):</strong>
                  <p className="text-muted-foreground">{formData.successMetrics.slice(0, 3).join(', ')}{formData.successMetrics.length > 3 && '...'}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChallengesStep;