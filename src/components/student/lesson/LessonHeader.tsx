
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface LessonHeaderProps {
  courseId: string | undefined;
  lessonTitle: string;
  progress: number;
}

const LessonHeader: React.FC<LessonHeaderProps> = ({ 
  courseId, 
  lessonTitle,
  progress 
}) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* Breadcrumb navigation */}
      <div className="flex items-center text-sm text-muted-foreground">
        <Button 
          variant="ghost" 
          className="p-0 h-auto" 
          onClick={() => navigate(`/student/courses/${courseId}`)}
        >
          <span>Course</span>
        </Button>
        <ChevronRight className="h-4 w-4 mx-2" />
        <span>{lessonTitle}</span>
      </div>

      {/* Progress indicator */}
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  );
};

export default LessonHeader;
