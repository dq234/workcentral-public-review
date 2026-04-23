import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, BookOpen, Award, Clock, CheckCircle2 } from 'lucide-react';
import { useUnifiedTraining, UnifiedEnrollment } from '../hooks/useUnifiedTraining';
import { cn } from '@/lib/utils';

const CourseProgressItem: React.FC<{ enrollment: UnifiedEnrollment }> = ({ enrollment }) => {
  const isCompleted = enrollment.progress >= 100 || enrollment.status === 'completed';
  
  return (
    <div className="flex items-center gap-4 py-3 border-b last:border-0">
      <div className={cn(
        'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0',
        isCompleted ? 'bg-success/20' : 'bg-primary/10'
      )}>
        {isCompleted ? (
          <CheckCircle2 className="h-5 w-5 text-success" />
        ) : (
          <BookOpen className="h-5 w-5 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm truncate">{enrollment.title}</span>
          {enrollment.isMandatory && (
            <Badge variant="destructive" className="text-xs">Required</Badge>
          )}
          <Badge 
            variant="outline" 
            className={cn(
              'text-xs',
              enrollment.source === 'hr_training' 
                ? 'border-[hsl(240,100%,25%)] text-[hsl(240,100%,25%)]' 
                : 'border-[hsl(174,71%,56%)] text-[hsl(174,71%,56%)]'
            )}
          >
            {enrollment.source === 'hr_training' ? 'HR' : 'LMS'}
          </Badge>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Progress 
            value={enrollment.progress} 
            className="h-2 flex-1 bg-muted"
          />
          <span className="text-xs text-muted-foreground w-10 text-right">
            {Math.round(enrollment.progress)}%
          </span>
        </div>
      </div>
    </div>
  );
};

const EmployeeLearningDashboard: React.FC = () => {
  const { 
    enrollments, 
    mandatoryTraining, 
    electiveCourses, 
    stats, 
    isLoading 
  } = useUnifiedTraining();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Card>
          <CardContent className="p-6">
            <div className="h-20 bg-muted rounded" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Progress Card */}
      <Card className="bg-gradient-to-r from-[hsl(240,100%,25%)] to-[hsl(240,100%,35%)] text-white border-0">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-white">
            <GraduationCap className="h-5 w-5" />
            Overall Training Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-4xl font-bold text-[hsl(51,100%,50%)]">
                  {stats.overallProgress}%
                </span>
                <p className="text-white/80 text-sm mt-1">
                  {stats.completedCount}/{stats.totalEnrollments} courses completed
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-[hsl(174,71%,56%)]">
                  <Award className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {stats.mandatoryCompleted}/{stats.mandatoryTotal} Mandatory
                  </span>
                </div>
              </div>
            </div>
            <Progress 
              value={stats.overallProgress} 
              className="h-3 bg-white/20"
            >
              <div 
                className="h-full bg-[hsl(51,100%,50%)] transition-all rounded-full"
                style={{ width: `${stats.overallProgress}%` }}
              />
            </Progress>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{stats.totalEnrollments}</div>
            <p className="text-xs text-muted-foreground">Total Courses</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-success">{stats.completedCount}</div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-warning">{stats.inProgressCount}</div>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-destructive">
              {stats.mandatoryTotal - stats.mandatoryCompleted}
            </div>
            <p className="text-xs text-muted-foreground">Required Left</p>
          </CardContent>
        </Card>
      </div>

      {/* Mandatory Training Section */}
      {mandatoryTraining.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Award className="h-5 w-5 text-destructive" />
                Mandatory HR Training
              </span>
              <Badge variant="outline">
                {stats.mandatoryCompleted}/{stats.mandatoryTotal}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {mandatoryTraining.map((enrollment) => (
                <CourseProgressItem key={enrollment.id} enrollment={enrollment} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Elective Courses Section */}
      {electiveCourses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[hsl(174,71%,56%)]" />
                Elective Courses (from LMS)
              </span>
              <Badge variant="outline">
                {electiveCourses.filter(e => e.progress >= 100).length}/{electiveCourses.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {electiveCourses.map((enrollment) => (
                <CourseProgressItem key={enrollment.id} enrollment={enrollment} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {enrollments.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Courses Enrolled</h3>
            <p className="text-muted-foreground">
              You haven't enrolled in any training courses yet. Check with your HR team for mandatory training or browse the LMS catalog.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EmployeeLearningDashboard;
