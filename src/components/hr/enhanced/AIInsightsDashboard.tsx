import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, TrendingDown, Users, AlertTriangle } from 'lucide-react';
import { useAIInsights } from '@/modules/hrm/hooks/useAIInsights';
import { useHRAnalytics } from '@/modules/hrm/hooks/useHRAnalytics';

const AIInsightsDashboard: React.FC = () => {
  const { insights, isLoading } = useAIInsights();
  const { data: hrMetrics } = useHRAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading AI insights...</p>
        </div>
      </div>
    );
  }

  const attritionInsights = insights.filter(i => i.type === 'attrition_risk');
  const headcountInsights = insights.filter(i => i.type === 'headcount_forecast');
  const riskInsights = insights.filter(i => i.severity === 'high');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">AI Insights Dashboard</h2>
        <p className="text-muted-foreground">Attrition prediction, headcount trends, and workforce analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Attrition Prediction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {hrMetrics && typeof hrMetrics === 'object' && 'attrition_rate' in hrMetrics ? Number(hrMetrics.attrition_rate) : 0}%
            </div>
            <p className="text-sm text-muted-foreground">Predicted attrition rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Headcount Forecast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              +{hrMetrics && typeof hrMetrics === 'object' && 'projected_hires' in hrMetrics ? Number(hrMetrics.projected_hires) : 0}
            </div>
            <p className="text-sm text-muted-foreground">New hires needed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Risk Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {riskInsights.length}
            </div>
            <p className="text-sm text-muted-foreground">High-risk employees</p>
          </CardContent>
        </Card>
      </div>

      {insights.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Recent Insights</h3>
          {insights.slice(0, 5).map((insight) => (
            <Card key={insight.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{insight.title}</h4>
                    <p className="text-sm text-muted-foreground">{insight.description}</p>
                    {insight.recommendation && (
                      <p className="text-sm text-blue-600 mt-2">💡 {insight.recommendation}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{insight.confidence_score}%</span>
                    <div className={`h-2 w-2 rounded-full ${
                      insight.severity === 'high' ? 'bg-red-500' : 
                      insight.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AIInsightsDashboard;