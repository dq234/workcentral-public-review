import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MultiPosition } from './types';
import { Clock, Plus, X } from 'lucide-react';

interface HiringProcessStepProps {
  positions: MultiPosition[];
  updatePosition: (index: number, field: keyof MultiPosition, value: string | string[]) => void;
}

const HiringProcessStep: React.FC<HiringProcessStepProps> = ({
  positions,
  updatePosition,
}) => {
  const urgencyOptions = [
    'Immediate (ASAP)',
    'Within 2 weeks',
    'Within 1 month',
    'Within 2-3 months',
    'Within 6 months',
    'No rush / When we find the right person'
  ];

  const hiringProcessOptions = [
    'Initial Phone Screening',
    'HR Interview',
    'Technical Assessment',
    'Technical Interview',
    'Behavioral Interview',
    'Panel Interview',
    'Case Study Presentation',
    'Reference Check',
    'Background Check',
    'Final Interview with Leadership',
    'Culture Fit Assessment',
    'Portfolio Review'
  ];

  const addHiringStep = (positionIndex: number, step: string) => {
    const currentSteps = positions[positionIndex].hiringProcess;
    if (!currentSteps.includes(step)) {
      updatePosition(positionIndex, 'hiringProcess', [...currentSteps, step]);
    }
  };

  const removeHiringStep = (positionIndex: number, stepIndex: number) => {
    const currentSteps = positions[positionIndex].hiringProcess;
    updatePosition(positionIndex, 'hiringProcess', currentSteps.filter((_, i) => i !== stepIndex));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Hiring Process & Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Define the hiring process, timeline, and urgency for each position.
          </p>
        </CardContent>
      </Card>

      {positions.map((position, index) => (
        <Card key={position.id}>
          <CardHeader>
            <CardTitle className="text-lg">
              {position.title || `Position ${index + 1}`} - Hiring Process
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`urgency-${index}`}>Urgency Level *</Label>
                <Select
                  value={position.urgency}
                  onValueChange={(value) => updatePosition(index, 'urgency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select urgency level" />
                  </SelectTrigger>
                  <SelectContent>
                    {urgencyOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`start-date-${index}`}>Preferred Start Date</Label>
                <Select
                  value={position.startDate}
                  onValueChange={(value) => updatePosition(index, 'startDate', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select start date" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediately">Immediately</SelectItem>
                    <SelectItem value="2-weeks">2 weeks notice period</SelectItem>
                    <SelectItem value="1-month">1 month</SelectItem>
                    <SelectItem value="2-months">2 months</SelectItem>
                    <SelectItem value="3-months">3 months</SelectItem>
                    <SelectItem value="flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Hiring Process Steps</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                {hiringProcessOptions.map((step) => (
                  <Button
                    key={step}
                    type="button"
                    variant={position.hiringProcess.includes(step) ? "default" : "outline"}
                    size="sm"
                    onClick={() => 
                      position.hiringProcess.includes(step) 
                        ? removeHiringStep(index, position.hiringProcess.indexOf(step))
                        : addHiringStep(index, step)
                    }
                    className="justify-start text-sm"
                  >
                    {position.hiringProcess.includes(step) ? (
                      <X className="h-3 w-3 mr-2" />
                    ) : (
                      <Plus className="h-3 w-3 mr-2" />
                    )}
                    {step}
                  </Button>
                ))}
              </div>
              
              {position.hiringProcess.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Selected Process Steps:</Label>
                  <div className="flex flex-wrap gap-2">
                    {position.hiringProcess.map((step, stepIndex) => (
                      <Badge key={stepIndex} variant="secondary" className="flex items-center gap-1">
                        {stepIndex + 1}. {step}
                        <X 
                          className="h-3 w-3 cursor-pointer" 
                          onClick={() => removeHiringStep(index, stepIndex)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`interview-stages-${index}`}>Interview Process Details</Label>
              <Textarea
                id={`interview-stages-${index}`}
                value={position.interviewStages}
                onChange={(e) => updatePosition(index, 'interviewStages', e.target.value)}
                placeholder="Describe the interview process, number of rounds, who will be involved, duration, etc."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`team-size-${index}`}>Team Size</Label>
                <Select
                  value={position.teamSize}
                  onValueChange={(value) => updatePosition(index, 'teamSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select team size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-5">1-5 people</SelectItem>
                    <SelectItem value="6-10">6-10 people</SelectItem>
                    <SelectItem value="11-20">11-20 people</SelectItem>
                    <SelectItem value="21-50">21-50 people</SelectItem>
                    <SelectItem value="50+">50+ people</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`reporting-${index}`}>Reporting Structure</Label>
                <Select
                  value={position.reportingStructure}
                  onValueChange={(value) => updatePosition(index, 'reportingStructure', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select reporting structure" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual-contributor">Individual Contributor</SelectItem>
                    <SelectItem value="team-lead">Team Lead</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="senior-manager">Senior Manager</SelectItem>
                    <SelectItem value="director">Director</SelectItem>
                    <SelectItem value="vp">Vice President</SelectItem>
                    <SelectItem value="c-level">C-Level</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default HiringProcessStep;