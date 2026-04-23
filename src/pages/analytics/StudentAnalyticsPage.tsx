import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StudentProgressDashboard } from '@/components/analytics/StudentProgressDashboard';
import { BarChart3, TrendingUp } from 'lucide-react';

export const StudentAnalyticsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <BarChart3 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Learning Analytics</h1>
            <p className="text-muted-foreground">
              Track your learning progress, engagement, and achievements
            </p>
          </div>
        </div>
      </div>

      {/* Welcome Card */}
      <Card className="border-none bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Your Learning Journey</span>
          </CardTitle>
          <CardDescription>
            Monitor your progress, celebrate achievements, and discover insights to enhance your learning experience.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Main Dashboard */}
      <StudentProgressDashboard />
    </div>
  );
};