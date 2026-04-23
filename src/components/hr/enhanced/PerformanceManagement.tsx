import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Target, TrendingUp, Users, BarChart3 } from 'lucide-react';

const PerformanceManagement: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Performance Management</h2>
        <p className="text-muted-foreground">OKR/KPI management with 360° feedback and AI promotion readiness scoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              OKRs & KPIs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Track objectives and key results across teams</p>
            <Button className="w-full mt-4">Manage Goals</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              360° Feedback
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Comprehensive peer and manager feedback</p>
            <Button className="w-full mt-4">Start Review</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              AI Promotion Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">AI-powered readiness assessment</p>
            <Button className="w-full mt-4">View Insights</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PerformanceManagement;