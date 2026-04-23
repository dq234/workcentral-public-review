import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InstructorAnalyticsDashboard } from '@/components/analytics/InstructorAnalyticsDashboard';
import { BarChart3, Users } from 'lucide-react';

export const InstructorAnalyticsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Course Analytics</h1>
            <p className="text-muted-foreground">
              Monitor student progress, engagement, and course performance
            </p>
          </div>
        </div>
      </div>

      {/* Welcome Card */}
      <Card className="border-none bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Instructor Dashboard</span>
          </CardTitle>
          <CardDescription>
            Get comprehensive insights into your courses, student performance, and teaching effectiveness.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Main Dashboard */}
      <InstructorAnalyticsDashboard />
    </div>
  );
};