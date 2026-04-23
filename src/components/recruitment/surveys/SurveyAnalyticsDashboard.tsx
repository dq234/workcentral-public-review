import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTalentSolutionsSurveys } from '@/hooks/recruitment/useTalentSolutionsSurveys';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';

export const SurveyAnalyticsDashboard: React.FC = () => {
  const { surveys, loading } = useTalentSolutionsSurveys();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Calculate analytics
  const totalSurveys = surveys.length;
  const surveysByStatus = surveys.reduce((acc, survey) => {
    const status = survey.status || 'new';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const conversionRate = totalSurveys > 0 ? 
    ((surveysByStatus.job_created || 0) / totalSurveys * 100).toFixed(1) : '0';

  const averageLeadScore = surveys.length > 0 ? 
    (surveys.reduce((sum, survey) => sum + (survey.lead_score?.total_score || 0), 0) / surveys.length).toFixed(1) : '0';

  // Prepare chart data
  const statusData = Object.entries(surveysByStatus).map(([status, count]) => ({
    status: status.replace('_', ' ').toUpperCase(),
    count
  }));

  const priorityData = surveys.reduce((acc, survey) => {
    const priority = survey.lead_score?.priority_level || 'cold';
    acc[priority] = (acc[priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const priorityChartData = Object.entries(priorityData).map(([priority, count]) => ({
    priority: priority.toUpperCase(),
    count,
    percentage: ((count / totalSurveys) * 100).toFixed(1)
  }));

  // Source analytics
  const sourceData = surveys.reduce((acc, survey) => {
    const source = survey.conversion_source || 'unknown';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sourceChartData = Object.entries(sourceData).map(([source, count]) => ({
    source: source.replace('-', ' ').toUpperCase(),
    count
  }));

  // Time series data (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const timeSeriesData = last7Days.map(date => {
    const count = surveys.filter(survey => 
      survey.created_at.split('T')[0] === date
    ).length;
    return {
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      submissions: count
    };
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold">{totalSurveys}</div>
            <p className="text-sm text-muted-foreground">Total Surveys</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-green-600">{conversionRate}%</div>
            <p className="text-sm text-muted-foreground">Conversion Rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">{averageLeadScore}</div>
            <p className="text-sm text-muted-foreground">Avg Lead Score</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-orange-600">
              {surveysByStatus.in_progress || 0}
            </div>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Survey Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Lead Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ priority, percentage }) => `${priority} (${percentage}%)`}
                >
                  {priorityChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Source Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Traffic Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sourceChartData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="source" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Submissions Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Submissions Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="submissions" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  dot={{ fill: '#8884d8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Lead Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Top Quality Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {surveys
              .filter(survey => survey.lead_score?.total_score >= 70)
              .sort((a, b) => (b.lead_score?.total_score || 0) - (a.lead_score?.total_score || 0))
              .slice(0, 5)
              .map((survey) => (
                <div key={survey.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{survey.email}</h4>
                    <p className="text-sm text-muted-foreground">
                      {survey.survey_data?.companyName} - {survey.survey_data?.positionTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      survey.lead_score?.priority_level === 'hot' ? 'destructive' : 
                      survey.lead_score?.priority_level === 'warm' ? 'default' : 'secondary'
                    }>
                      {survey.lead_score?.priority_level?.toUpperCase()}
                    </Badge>
                    <div className="text-right">
                      <div className="font-bold">{survey.lead_score?.total_score || 0}</div>
                      <div className="text-xs text-muted-foreground">Score</div>
                    </div>
                  </div>
                </div>
              ))}
            {surveys.filter(survey => survey.lead_score?.total_score >= 70).length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No high-quality leads yet. Check back as more surveys are submitted.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};