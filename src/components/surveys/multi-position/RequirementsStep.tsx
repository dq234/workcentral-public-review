import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MultiPosition } from './types';
import { BookOpen, Plus, X } from 'lucide-react';

interface RequirementsStepProps {
  positions: MultiPosition[];
  updatePosition: (index: number, field: keyof MultiPosition, value: string | string[]) => void;
}

const RequirementsStep: React.FC<RequirementsStepProps> = ({
  positions,
  updatePosition,
}) => {
  const [newSkill, setNewSkill] = useState<string[]>([]);

  const experienceOptions = [
    'Entry Level (0-2 years)',
    'Mid Level (2-5 years)',
    'Senior Level (5-8 years)',
    'Lead Level (8-12 years)',
    'Executive Level (12+ years)'
  ];

  const educationOptions = [
    'High School',
    'Associate Degree',
    'Bachelor\'s Degree',
    'Master\'s Degree',
    'PhD/Doctorate',
    'Professional Certification',
    'No formal requirement'
  ];

  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'SQL', 'AWS',
    'Project Management', 'Leadership', 'Communication', 'Problem Solving',
    'Data Analysis', 'Marketing', 'Sales', 'Customer Service', 'Design',
    'Machine Learning', 'DevOps', 'Agile', 'Scrum'
  ];

  const addSkill = (positionIndex: number, skill: string) => {
    const currentSkills = positions[positionIndex].requiredSkills;
    if (skill.trim() && !currentSkills.includes(skill.trim())) {
      updatePosition(positionIndex, 'requiredSkills', [...currentSkills, skill.trim()]);
      setNewSkill(prev => ({ ...prev, [positionIndex]: '' }));
    }
  };

  const removeSkill = (positionIndex: number, skillIndex: number) => {
    const currentSkills = positions[positionIndex].requiredSkills;
    updatePosition(positionIndex, 'requiredSkills', currentSkills.filter((_, i) => i !== skillIndex));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Requirements & Qualifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Define the specific requirements and qualifications for each position.
          </p>
        </CardContent>
      </Card>

      {positions.map((position, index) => (
        <Card key={position.id}>
          <CardHeader>
            <CardTitle className="text-lg">
              {position.title || `Position ${index + 1}`} - Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`experience-${index}`}>Experience Level *</Label>
                <Select
                  value={position.experienceYears}
                  onValueChange={(value) => updatePosition(index, 'experienceYears', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`education-${index}`}>Education Requirement</Label>
                <Select
                  value={position.education}
                  onValueChange={(value) => updatePosition(index, 'education', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select education requirement" />
                  </SelectTrigger>
                  <SelectContent>
                    {educationOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`certifications-${index}`}>Required Certifications</Label>
              <Textarea
                id={`certifications-${index}`}
                value={position.certifications}
                onChange={(e) => updatePosition(index, 'certifications', e.target.value)}
                placeholder="List any required certifications, licenses, or professional qualifications"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Required Skills *</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                {commonSkills.map((skill) => (
                  <Button
                    key={skill}
                    type="button"
                    variant={position.requiredSkills.includes(skill) ? "default" : "outline"}
                    size="sm"
                    onClick={() => 
                      position.requiredSkills.includes(skill) 
                        ? removeSkill(index, position.requiredSkills.indexOf(skill))
                        : addSkill(index, skill)
                    }
                    className="justify-start text-xs"
                  >
                    {position.requiredSkills.includes(skill) ? (
                      <X className="h-3 w-3 mr-1" />
                    ) : (
                      <Plus className="h-3 w-3 mr-1" />
                    )}
                    {skill}
                  </Button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={newSkill[index] || ''}
                  onChange={(e) => setNewSkill(prev => ({ ...prev, [index]: e.target.value }))}
                  placeholder="Add custom skill"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addSkill(index, newSkill[index] || '');
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => addSkill(index, newSkill[index] || '')}
                  size="sm"
                >
                  Add
                </Button>
              </div>
              
              {position.requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {position.requiredSkills.map((skill, skillIndex) => (
                    <Badge key={skillIndex} variant="secondary" className="flex items-center gap-1">
                      {skill}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => removeSkill(index, skillIndex)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`additional-${index}`}>Additional Requirements</Label>
              <Textarea
                id={`additional-${index}`}
                value={position.additionalRequirements}
                onChange={(e) => updatePosition(index, 'additionalRequirements', e.target.value)}
                placeholder="Any additional requirements, preferences, or nice-to-have qualifications"
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default RequirementsStep;