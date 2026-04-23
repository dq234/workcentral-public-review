import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Activity, Brain, TrendingUp } from 'lucide-react';
import { useHRAnalytics } from '@/modules/hrm/hooks/useHRAnalytics';

const EmployeeWellbeing: React.FC = () => {
  const { data: hrMetrics, isLoading } = useHRAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading wellbeing data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Employee Wellbeing</h2>
        <p className="text-muted-foreground">AI-driven engagement and health tracking</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Engagement Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {hrMetrics && typeof hrMetrics === 'object' && 'employee_engagement_score' in hrMetrics ? Number(hrMetrics.employee_engagement_score) : 78}%
            </div>
            <p className="text-sm text-muted-foreground">Overall engagement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Wellness Index
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {hrMetrics && typeof hrMetrics === 'object' && 'wellness_index' in hrMetrics ? Number(hrMetrics.wellness_index) : 8.2}
            </div>
            <p className="text-sm text-muted-foreground">Health & wellness</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Stress Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {hrMetrics && typeof hrMetrics === 'object' && 'avg_stress_level' in hrMetrics ? Number(hrMetrics.avg_stress_level) : 'Low'}
            </div>
            <p className="text-sm text-muted-foreground">Average stress level</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeWellbeing;