
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface LessonErrorStateProps {
  courseId: string | undefined;
}

const LessonErrorState: React.FC<LessonErrorStateProps> = ({ courseId }) => {
  const navigate = useNavigate();

  return (
    <Card className="mx-auto max-w-lg mt-8">
      <CardHeader>
        <CardTitle>Lesson Not Found</CardTitle>
        <CardDescription>
          We couldn't find the lesson you're looking for
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button 
          onClick={() => navigate(`/student/courses/${courseId}`)}
          className="w-full"
        >
          Return to Course
        </Button>
      </CardFooter>
    </Card>
  );
};

export default LessonErrorState;
