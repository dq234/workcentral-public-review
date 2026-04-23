import React from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Clock } from 'lucide-react';

interface DurationTabsProps {
  category: string;
  selectedDuration: string;
  onDurationChange: (duration: string) => void;
}

const DurationTabs: React.FC<DurationTabsProps> = ({
  category,
  selectedDuration,
  onDurationChange
}) => {
  const getDurations = () => {
    switch (category) {
      case 'coworking':
        return [
          { value: 'hour', label: 'Hourly' },
          { value: 'day', label: 'Daily' },
          { value: 'week', label: 'Weekly' },
          { value: 'month', label: 'Monthly' }
        ];
      case 'meeting':
      case 'training':
        return [
          { value: 'hour', label: 'Hourly' },
          { value: 'day', label: 'Half/Full Day' }
        ];
      case 'private_office':
        return [
          { value: 'month', label: 'Monthly' },
          { value: 'quarter', label: 'Quarterly' },
          { value: 'year', label: 'Yearly' }
        ];
      default:
        return [
          { value: 'hour', label: 'Hourly' },
          { value: 'day', label: 'Daily' },
          { value: 'month', label: 'Monthly' }
        ];
    }
  };

  const durations = getDurations();

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium flex items-center">
        <Clock className="h-4 w-4 mr-2" />
        Duration
      </Label>
      <RadioGroup
        value={selectedDuration}
        onValueChange={onDurationChange}
        className="space-y-2"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="" id="all-durations" />
          <Label htmlFor="all-durations" className="cursor-pointer">
            All Durations
          </Label>
        </div>
        
        {durations.map((duration) => (
          <div key={duration.value} className="flex items-center space-x-2">
            <RadioGroupItem value={duration.value} id={duration.value} />
            <Label htmlFor={duration.value} className="cursor-pointer">
              {duration.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default DurationTabs;