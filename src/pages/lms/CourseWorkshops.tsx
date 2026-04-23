
import React from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock, Users } from 'lucide-react';

const CourseWorkshops: React.FC = () => {
  const { courseId } = useParams();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Course Workshops</h1>
        <p className="text-muted-foreground">Course ID: {courseId}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Workshops
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Workshop scheduling system will be implemented here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CourseWorkshops;
