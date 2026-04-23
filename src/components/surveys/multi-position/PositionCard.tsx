import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, Briefcase } from 'lucide-react';
import { MultiPosition } from './types';

interface PositionCardProps {
  position: MultiPosition;
  index: number;
  updatePosition: (index: number, field: keyof MultiPosition, value: string | string[]) => void;
  removePosition: (index: number) => void;
  canRemove: boolean;
}

const PositionCard: React.FC<PositionCardProps> = ({
  position,
  index,
  updatePosition,
  removePosition,
  canRemove
}) => {
  const [newSkill, setNewSkill] = React.useState('');
  const [newBenefit, setNewBenefit] = React.useState('');

  const addSkill = () => {
    if (newSkill.trim()) {
      updatePosition(index, 'requiredSkills', [...position.requiredSkills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillIndex: number) => {
    updatePosition(
      index,
      'requiredSkills',
      position.requiredSkills.filter((_, i) => i !== skillIndex)
    );
  };

  const addBenefit = () => {
    if (newBenefit.trim()) {
      updatePosition(index, 'benefits', [...position.benefits, newBenefit.trim()]);
      setNewBenefit('');
    }
  };

  const removeBenefit = (benefitIndex: number) => {
    updatePosition(
      index,
      'benefits',
      position.benefits.filter((_, i) => i !== benefitIndex)
    );
  };

  return (
    <Card className="relative">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Position {index + 1}
          </div>
          {canRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removePosition(index)}
              className="text-red-600 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Job Title *</Label>
            <Input
              value={position.title}
              onChange={(e) => updatePosition(index, 'title', e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Department *</Label>
            <Input
              value={position.department}
              onChange={(e) => updatePosition(index, 'department', e.target.value)}
              placeholder="e.g., Engineering"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Location</Label>
            <Input
              value={position.location}
              onChange={(e) => updatePosition(index, 'location', e.target.value)}
              placeholder="e.g., New York, NY or Remote"
            />
          </div>
          <div className="space-y-2">
            <Label>Remote Policy</Label>
            <Select
              value={position.remotePolicy}
              onValueChange={(value) => updatePosition(index, 'remotePolicy', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select remote policy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="on-site">On-site only</SelectItem>
                <SelectItem value="remote">Fully remote</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="flexible">Flexible</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Seniority Level *</Label>
            <Select
              value={position.seniority}
              onValueChange={(value) => updatePosition(index, 'seniority', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select seniority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                <SelectItem value="junior">Junior (2-4 years)</SelectItem>
                <SelectItem value="mid">Mid-Level (4-7 years)</SelectItem>
                <SelectItem value="senior">Senior (7-10 years)</SelectItem>
                <SelectItem value="lead">Lead/Principal (10+ years)</SelectItem>
                <SelectItem value="executive">Executive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Employment Type *</Label>
            <Select
              value={position.employmentType}
              onValueChange={(value) => updatePosition(index, 'employmentType', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full-time">Full-time</SelectItem>
                <SelectItem value="part-time">Part-time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="freelance">Freelance</SelectItem>
                <SelectItem value="internship">Internship</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Required Skills</Label>
          <div className="flex gap-2 mb-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a required skill"
              onKeyPress={(e) => e.key === 'Enter' && addSkill()}
            />
            <Button type="button" onClick={addSkill} size="sm">
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {position.requiredSkills.map((skill, skillIndex) => (
              <Badge key={skillIndex} variant="outline" className="flex items-center gap-1">
                {skill}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeSkill(skillIndex)}
                />
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Experience Years *</Label>
            <Select
              value={position.experienceYears}
              onValueChange={(value) => updatePosition(index, 'experienceYears', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-1">0-1 years</SelectItem>
                <SelectItem value="2-3">2-3 years</SelectItem>
                <SelectItem value="4-5">4-5 years</SelectItem>
                <SelectItem value="6-8">6-8 years</SelectItem>
                <SelectItem value="9-12">9-12 years</SelectItem>
                <SelectItem value="13+">13+ years</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Salary Range</Label>
            <Input
              value={position.salaryRange}
              onChange={(e) => updatePosition(index, 'salaryRange', e.target.value)}
              placeholder="e.g., 80,000-120,000"
            />
          </div>
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select
              value={position.currency}
              onValueChange={(value) => updatePosition(index, 'currency', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Currency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="CAD">CAD</SelectItem>
                <SelectItem value="AUD">AUD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Benefits & Perks</Label>
          <div className="flex gap-2 mb-2">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Add a benefit"
              onKeyPress={(e) => e.key === 'Enter' && addBenefit()}
            />
            <Button type="button" onClick={addBenefit} size="sm">
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {position.benefits.map((benefit, benefitIndex) => (
              <Badge key={benefitIndex} variant="secondary" className="flex items-center gap-1">
                {benefit}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeBenefit(benefitIndex)}
                />
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Urgency *</Label>
            <Select
              value={position.urgency}
              onValueChange={(value) => updatePosition(index, 'urgency', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - Can wait 3+ months</SelectItem>
                <SelectItem value="medium">Medium - Need within 2-3 months</SelectItem>
                <SelectItem value="high">High - Need within 1 month</SelectItem>
                <SelectItem value="urgent">Urgent - Need within 2 weeks</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Preferred Start Date</Label>
            <Input
              type="date"
              value={position.startDate}
              onChange={(e) => updatePosition(index, 'startDate', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Additional Requirements</Label>
          <Textarea
            value={position.additionalRequirements}
            onChange={(e) => updatePosition(index, 'additionalRequirements', e.target.value)}
            placeholder="Any specific requirements, certifications, or preferences for this role"
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default PositionCard;