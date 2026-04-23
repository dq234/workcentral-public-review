import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { GraduationCap } from 'lucide-react';

const SimpleTrainingDevelopment: React.FC = () => {
  const { trainingEnrollments, isLoading } = useComprehensiveHR();

  if (isLoading) {
    return <div>Loading training data...</div>;
  }

  // Use real enrollment data from database
  const enrollments = trainingEnrollments || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-4">Training & Development</h2>
        <p className="text-muted-foreground">Employee training programs and progress tracking</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Training Enrollments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {enrollments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No training enrollments yet</p>
              <p className="text-sm">Enroll employees in training programs to track their progress here.</p>
            </div>
          ) : (
            enrollments.map((enrollment) => (
              <div key={enrollment.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium">{enrollment.hr_training_programs?.title || 'Training Program'}</div>
                    <div className="text-sm text-muted-foreground">Program ID: {enrollment.program_id}</div>
                    <div className="text-xs text-muted-foreground">Employee ID: {enrollment.employee_id}</div>
                    <div className="text-xs text-muted-foreground">
                      Enrolled: {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant={enrollment.status === 'completed' ? 'default' : 'secondary'}>
                    {enrollment.status}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{enrollment.progress}%</span>
                  </div>
                  <Progress value={enrollment.progress} className="h-2" />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleTrainingDevelopment;