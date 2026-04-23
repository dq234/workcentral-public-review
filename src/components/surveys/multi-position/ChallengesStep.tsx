import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MultiPositionFormData } from './types';
import { Target, TrendingUp, Plus, X } from 'lucide-react';

interface ChallengesStepProps {
  formData: MultiPositionFormData;
  updateFormData: (updates: Partial<MultiPositionFormData>) => void;
}

const ChallengesStep: React.FC<ChallengesStepProps> = ({
  formData,
  updateFormData,
}) => {
  const [newChallenge, setNewChallenge] = useState('');
  const [newPreference, setNewPreference] = useState('');
  const [newMetric, setNewMetric] = useState('');

  const commonChallenges = [
    'Finding qualified candidates',
    'Competition for talent',
    'Long hiring timelines',
    'Budget constraints',
    'Remote work coordination',
    'Cultural fit assessment',
    'Technical skill verification',
    'Candidate ghosting',
    'Salary expectations mismatch',
    'Limited candidate pool'
  ];

  const commonPreferences = [
    'Local candidates preferred',
    'Open to remote candidates',
    'Industry experience required',
    'Growth mindset important',
    'Team collaboration skills',
    'Self-motivated individuals',
    'Strong communication skills',
    'Diverse backgrounds welcome',
    'Startup experience valued',
    'Leadership potential'
  ];

  const commonMetrics = [
    'Time to hire',
    'Quality of hire',
    'Retention rate',
    'Cost per hire',
    'Candidate satisfaction',
    'Manager satisfaction',
    'Performance ratings',
    'Cultural fit score',
    'Diversity metrics',
    'Source effectiveness'
  ];

  const addItem = (field: keyof MultiPositionFormData, value: string, setter: (value: string) => void) => {
    if (value.trim()) {
      const currentArray = formData[field] as string[];
      if (!currentArray.includes(value.trim())) {
        updateFormData({
          [field]: [...currentArray, value.trim()]
        });
        setter('');
      }
    }
  };

  const removeItem = (field: keyof MultiPositionFormData, index: number) => {
    const currentArray = formData[field] as string[];
    updateFormData({
      [field]: currentArray.filter((_, i) => i !== index)
    });
  };

  const toggleCommonItem = (field: keyof MultiPositionFormData, item: string) => {
    const currentArray = formData[field] as string[];
    if (currentArray.includes(item)) {
      updateFormData({
        [field]: currentArray.filter(i => i !== item)
      });
    } else {
      updateFormData({
        [field]: [...currentArray, item]
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Challenges & Success Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Help us understand your hiring challenges and define success for this multi-position recruitment.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Hiring Challenges</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {commonChallenges.map((challenge) => (
              <Button
                key={challenge}
                type="button"
                variant={formData.hiringChallenges.includes(challenge) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleCommonItem('hiringChallenges', challenge)}
                className="justify-start text-xs"
              >
                {formData.hiringChallenges.includes(challenge) ? (
                  <X className="h-3 w-3 mr-1" />
                ) : (
                  <Plus className="h-3 w-3 mr-1" />
                )}
                {challenge}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={newChallenge}
              onChange={(e) => setNewChallenge(e.target.value)}
              placeholder="Add custom challenge"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addItem('hiringChallenges', newChallenge, setNewChallenge);
                }
              }}
            />
            <Button
              type="button"
              onClick={() => addItem('hiringChallenges', newChallenge, setNewChallenge)}
              size="sm"
            >
              Add
            </Button>
          </div>

          {formData.hiringChallenges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.hiringChallenges.map((challenge, index) => (
                <Badge key={index} variant="destructive" className="flex items-center gap-1">
                  {challenge}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeItem('hiringChallenges', index)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Candidate Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {commonPreferences.map((preference) => (
              <Button
                key={preference}
                type="button"
                variant={formData.candidatePreferences.includes(preference) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleCommonItem('candidatePreferences', preference)}
                className="justify-start text-xs"
              >
                {formData.candidatePreferences.includes(preference) ? (
                  <X className="h-3 w-3 mr-1" />
                ) : (
                  <Plus className="h-3 w-3 mr-1" />
                )}
                {preference}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={newPreference}
              onChange={(e) => setNewPreference(e.target.value)}
              placeholder="Add custom preference"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addItem('candidatePreferences', newPreference, setNewPreference);
                }
              }}
            />
            <Button
              type="button"
              onClick={() => addItem('candidatePreferences', newPreference, setNewPreference)}
              size="sm"
            >
              Add
            </Button>
          </div>

          {formData.candidatePreferences.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.candidatePreferences.map((preference, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {preference}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeItem('candidatePreferences', index)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Success Metrics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {commonMetrics.map((metric) => (
              <Button
                key={metric}
                type="button"
                variant={formData.successMetrics.includes(metric) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleCommonItem('successMetrics', metric)}
                className="justify-start text-xs"
              >
                {formData.successMetrics.includes(metric) ? (
                  <X className="h-3 w-3 mr-1" />
                ) : (
                  <Plus className="h-3 w-3 mr-1" />
                )}
                {metric}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={newMetric}
              onChange={(e) => setNewMetric(e.target.value)}
              placeholder="Add custom success metric"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  addItem('successMetrics', newMetric, setNewMetric);
                }
              }}
            />
            <Button
              type="button"
              onClick={() => addItem('successMetrics', newMetric, setNewMetric)}
              size="sm"
            >
              Add
            </Button>
          </div>

          {formData.successMetrics.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.successMetrics.map((metric, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1">
                  {metric}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeItem('successMetrics', index)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChallengesStep;