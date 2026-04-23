import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, Clock } from 'lucide-react';
import type { RecruitmentStepProps } from '@/types/recruitment';

interface HiringProcessStepProps extends RecruitmentStepProps {}

const URGENCY_LEVELS = [
  { value: 'immediate', label: 'Immediate (ASAP)', color: 'text-red-600' },
  { value: 'within_month', label: 'Within 1 Month', color: 'text-orange-600' },
  { value: 'within_quarter', label: 'Within 3 Months', color: 'text-yellow-600' },
  { value: 'within_year', label: 'Within 6-12 Months', color: 'text-green-600' },
  { value: 'no_rush', label: 'No Rush / Future Planning', color: 'text-blue-600' }
];

const HIRING_PROCESS_STEPS = [
  'Initial Screening Call',
  'Technical Assessment',
  'Hiring Manager Interview',
  'Team Interview',
  'Executive Interview',
  'Panel Interview',
  'Case Study/Presentation',
  'Reference Checks',
  'Background Check',
  'Skills Assessment',
  'Culture Fit Interview',
  'Final Decision Meeting'
];

const HiringProcessStep: React.FC<HiringProcessStepProps> = ({
  formData,
  updateFormData,
  errors
}) => {
  const handleProcessStepChange = (step: string, checked: boolean) => {
    const currentSteps = formData.hiringProcess || [];
    if (checked) {
      updateFormData({
        hiringProcess: [...currentSteps, step]
      });
    } else {
      updateFormData({
        hiringProcess: currentSteps.filter(s => s !== step)
      });
    }
  };

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const handleStartDateChange = (value: string) => {
    if (value) {
      const date = new Date(value);
      updateFormData({ startDate: date.toISOString() });
    } else {
      updateFormData({ startDate: '' });
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
          <Calendar className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Hiring Process & Timeline</CardTitle>
        <p className="text-muted-foreground">
          Define your hiring timeline and interview process
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Urgency Level */}
        <div className="space-y-3">
          <Label className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Hiring Urgency *
          </Label>
          <div className="grid gap-3">
            {URGENCY_LEVELS.map((level) => (
              <div key={level.value} className="flex items-center space-x-2">
                <input
                  type="radio"
                  id={level.value}
                  name="urgency"
                  value={level.value}
                  checked={formData.urgency === level.value}
                  onChange={() => updateFormData({ urgency: level.value })}
                  className="w-4 h-4"
                />
                <Label htmlFor={level.value} className={`cursor-pointer ${level.color}`}>
                  {level.label}
                </Label>
              </div>
            ))}
          </div>
          {errors.urgency && (
            <p className="text-sm text-destructive">{errors.urgency}</p>
          )}
        </div>

        {/* Preferred Start Date */}
        <div className="space-y-2">
          <Label htmlFor="startDate" className="text-base font-semibold">
            Preferred Start Date
          </Label>
          <Input
            id="startDate"
            type="date"
            value={formatDateForInput(formData.startDate)}
            onChange={(e) => handleStartDateChange(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
          <p className="text-xs text-muted-foreground">
            When would you like the candidate to start?
          </p>
        </div>

        {/* Interview Process Steps */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">
            Interview Process Steps *
          </Label>
          <p className="text-sm text-muted-foreground">
            Select the interview stages you plan to include in your hiring process:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {HIRING_PROCESS_STEPS.map((step) => (
              <div key={step} className="flex items-center space-x-2">
                <Checkbox
                  id={step}
                  checked={formData.hiringProcess?.includes(step) || false}
                  onCheckedChange={(checked) => handleProcessStepChange(step, checked as boolean)}
                />
                <Label htmlFor={step} className="cursor-pointer text-sm">
                  {step}
                </Label>
              </div>
            ))}
          </div>
          {errors.hiringProcess && (
            <p className="text-sm text-destructive">{errors.hiringProcess}</p>
          )}
        </div>

        {/* Interview Stages Detail */}
        <div className="space-y-2">
          <Label htmlFor="interviewStages" className="text-base font-semibold">
            Interview Process Details
          </Label>
          <Textarea
            id="interviewStages"
            placeholder="Describe your interview process in detail. Include number of rounds, who will be involved, types of questions, assessments, etc..."
            value={formData.interviewStages}
            onChange={(e) => updateFormData({ interviewStages: e.target.value })}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            Example: "3-round process: (1) 30-min screening with HR, (2) 60-min technical interview with team lead, (3) 45-min culture fit with hiring manager"
          </p>
        </div>

        {/* Special Considerations */}
        <div className="space-y-2">
          <Label htmlFor="specialConsiderations" className="text-base font-semibold">
            Special Considerations
          </Label>
          <Textarea
            id="specialConsiderations"
            placeholder="Any special considerations for the hiring process? (Remote interviews, specific availability, assessment requirements, etc.)"
            value={formData.specialConsiderations}
            onChange={(e) => updateFormData({ specialConsiderations: e.target.value })}
            rows={3}
          />
        </div>

        {/* Expected Timeline Summary */}
        {formData.urgency && (
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Timeline Summary
            </h4>
            <div className="space-y-1 text-sm">
              <p><strong>Urgency Level:</strong> {URGENCY_LEVELS.find(l => l.value === formData.urgency)?.label}</p>
              {formData.startDate && (
                <p><strong>Preferred Start Date:</strong> {new Date(formData.startDate).toLocaleDateString()}</p>
              )}
              {formData.hiringProcess && formData.hiringProcess.length > 0 && (
                <p><strong>Interview Stages:</strong> {formData.hiringProcess.length} selected</p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HiringProcessStep;