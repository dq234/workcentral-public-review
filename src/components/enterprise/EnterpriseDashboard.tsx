
import React from 'react';
import { useAdvancedAnalytics } from '@/hooks/useAdvancedAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface EnterpriseDashboardProps {
  enableAdvancedFeatures?: boolean;
}

const EnterpriseDashboard: React.FC<EnterpriseDashboardProps> = ({ 
  enableAdvancedFeatures = false 
}) => {
  const { 
    runAnalysis,
    loading: isLoading, 
    error
  } = useAdvancedAnalytics();

  // Mock data for display
  const userBehavior = {
    pageViews: 4567,
    bounceRate: 0.35,
    engagementEvents: 123
  };

  const conversionData = {
    ctaClicks: 45,
    formStarts: 23,
    formCompletions: 12
  };

  const insights = {
    userEngagementScore: 78,
    topPerformingPages: ['/home', '/about', '/contact'],
    recommendations: [
      'Improve page load time',
      'Add more call-to-action buttons',
      'Optimize mobile experience'
    ],
    conversionTrends: []
  };

  const handleExportAnalytics = async () => {
    try {
      const result = await runAnalysis({
        workspaceId: 'current-workspace',
        analysisType: 'trends'
      });
      console.log('Analytics exported:', result);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const handleScheduleReport = async () => {
    try {
      const result = await runAnalysis({
        workspaceId: 'current-workspace',
        analysisType: 'trends',
        timeframe: '30d'
      });
      console.log('Report scheduled:', result);
    } catch (err) {
      console.error('Schedule failed:', err);
    }
  };

  if (isLoading) {
    return <div>Loading enterprise dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Enterprise Analytics Dashboard</h2>
        {enableAdvancedFeatures && (
          <div className="space-x-2">
            <Button onClick={handleExportAnalytics}>Export Analytics</Button>
            <Button onClick={handleScheduleReport}>Schedule Report</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Engagement Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.userEngagementScore}</div>
            <p className="text-sm text-muted-foreground">Out of 100</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.topPerformingPages.length}</div>
            <p className="text-sm text-muted-foreground">Performing pages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userBehavior.pageViews > 0 
                ? Math.round((conversionData.ctaClicks / userBehavior.pageViews) * 100)
                : 0}%
            </div>
            <p className="text-sm text-muted-foreground">CTA conversion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.recommendations.length}</div>
            <p className="text-sm text-muted-foreground">Active insights</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {insights.recommendations.map((recommendation, index) => (
                <div key={index} className="p-2 bg-muted rounded text-sm">
                  {recommendation}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversion Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {insights.conversionTrends.length > 0 ? (
                insights.conversionTrends.map((trend, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{new Date(trend.date).toLocaleDateString()}</span>
                    <span>{trend.conversions} conversions</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No conversion data yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnterpriseDashboard;
