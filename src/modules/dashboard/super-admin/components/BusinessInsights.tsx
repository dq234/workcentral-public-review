
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { useFinancialMetrics } from '@/hooks/dashboard/useDashboardData';
import { usePlatformInsights } from '@/hooks/dashboard/usePlatformInsights';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface BusinessInsightsProps {
  className?: string;
}

export const BusinessInsights: React.FC<BusinessInsightsProps> = ({ className }) => {
  const { data: financialData, isLoading: financialLoading, error: financialError } = useFinancialMetrics();
  const { data: platformInsights = [], isLoading: insightsLoading, error: insightsError } = usePlatformInsights();

  const isLoading = financialLoading || insightsLoading;
  const error = financialError || insightsError;

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Business Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading insights...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !financialData) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Business Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Unable to load business insights</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Use real platform insights data
  const insights = platformInsights.map(insight => ({
    title: insight.title,
    message: insight.description,
    type: insight.priority === 'high' ? 'success' : insight.priority === 'medium' ? 'info' : 'warning',
    confidence: insight.confidence_score
  }));

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-l-green-500 bg-green-50';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50';
      default:
        return 'border-l-blue-500 bg-blue-50';
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Business Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <div key={index} className={`p-4 rounded-lg border-l-4 ${getInsightColor(insight.type)}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getInsightIcon(insight.type)}
                  <h4 className="font-semibold text-sm">{insight.title}</h4>
                </div>
                <Badge variant="outline" className="text-xs">
                  {insight.confidence}% confidence
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{insight.message}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border">
          <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Recommendations
          </h4>
          <ul className="space-y-2 text-sm text-purple-800">
            <li>• Consider expanding high-performing services to increase revenue</li>
            <li>• Monitor transaction patterns to optimize pricing strategies</li>
            <li>• Implement retention programs to maintain profit margins</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default BusinessInsights;
