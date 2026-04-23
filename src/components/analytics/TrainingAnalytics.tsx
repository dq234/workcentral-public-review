import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { GraduationCap, Trophy, BookOpen, Clock } from 'lucide-react';

interface TrainingAnalyticsProps {
  filters: any;
}

export const TrainingAnalytics: React.FC<TrainingAnalyticsProps> = ({ filters }) => {
  const enrollmentData = [
    { month: 'Jan', enrolled: 12, completed: 8, certificates: 6 },
    { month: 'Feb', enrolled: 15, completed: 12, certificates: 10 },
    { month: 'Mar', enrolled: 18, completed: 14, certificates: 12 },
    { month: 'Apr', enrolled: 22, completed: 18, certificates: 15 },
    { month: 'May', enrolled: 25, completed: 20, certificates: 18 },
    { month: 'Jun', enrolled: 28, completed: 24, certificates: 22 }
  ];

  const courseProgress = [
    { course: 'Business Management', progress: 85, enrolled: 12, completed: 10 },
    { course: 'Digital Marketing', progress: 72, enrolled: 8, completed: 6 },
    { course: 'Financial Planning', progress: 65, enrolled: 15, completed: 10 },
    { course: 'Leadership Skills', progress: 58, enrolled: 6, completed: 3 },
    { course: 'Customer Service', progress: 92, enrolled: 10, completed: 9 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Enrollments</p>
                <p className="text-2xl font-bold">120</p>
                <p className="text-xs text-green-600">+23% this quarter</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">78%</p>
                <p className="text-xs text-green-600">+5% improvement</p>
              </div>
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Certificates Earned</p>
                <p className="text-2xl font-bold">83</p>
                <p className="text-xs text-blue-600">+18% this month</p>
              </div>
              <Trophy className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Time to Complete</p>
                <p className="text-2xl font-bold">3.2w</p>
                <p className="text-xs text-green-600">-0.5w faster</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Training Progress Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={enrollmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="enrolled" stroke="#3B82F6" name="Enrolled" />
              <Line type="monotone" dataKey="completed" stroke="#10B981" name="Completed" />
              <Line type="monotone" dataKey="certificates" stroke="#F59E0B" name="Certificates" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Course Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {courseProgress.map((course, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{course.course}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={course.progress > 80 ? 'default' : 'secondary'}>
                      {course.progress}%
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {course.completed}/{course.enrolled}
                    </span>
                  </div>
                </div>
                <Progress value={course.progress} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Learning Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-lg bg-green-50 border border-green-200">
              <p className="text-sm font-medium text-green-800">Top Performer</p>
              <p className="text-xs text-green-600">Customer Service course has 92% completion rate</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
              <p className="text-sm font-medium text-orange-800">Needs Attention</p>
              <p className="text-xs text-orange-600">Leadership Skills course needs improvement - only 58% completion</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-sm font-medium text-blue-800">Opportunity</p>
              <p className="text-xs text-blue-600">23% increase in enrollments - consider adding more courses</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
              <p className="text-sm font-medium text-purple-800">Achievement</p>
              <p className="text-xs text-purple-600">83 certificates earned this period - excellent engagement!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};