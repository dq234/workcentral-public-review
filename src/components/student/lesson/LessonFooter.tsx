
import React from 'react';
import { CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

interface LessonFooterProps {
  progress: number;
  onMarkComplete: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

const LessonFooter: React.FC<LessonFooterProps> = ({ 
  progress, 
  onMarkComplete, 
  onPrevious, 
  onNext 
}) => {
  return (
    <CardFooter className="flex justify-between border-t pt-6">
      <Button 
        variant="outline" 
        onClick={onPrevious}
        className="flex items-center gap-1"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>
      
      <Button 
        onClick={onMarkComplete}
        variant={progress === 100 ? "outline" : "default"}
        className="flex items-center gap-1"
      >
        <CheckCircle2 className="h-4 w-4" />
        {progress === 100 ? 'Completed' : 'Mark as Complete'}
      </Button>
      
      <Button 
        onClick={onNext}
        className="flex items-center gap-1"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </CardFooter>
  );
};

export default LessonFooter;
