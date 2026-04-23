
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Database, Globe, Zap, TrendingUp, TrendingDown } from 'lucide-react';
import { useRealTimeUsageInsights } from '@/hooks/dashboard/useRealTimeUsageInsights';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface UsageInsightsProps {
  className?: string;
}

export const UsageInsights: React.FC<UsageInsightsProps> = ({ className }) => {
  const { usageData, isLoading } = useRealTimeUsageInsights();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Usage Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading usage insights...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!usageData.total_api_calls && !isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Usage Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No usage data available yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="dashboard-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Usage Insights
        </CardTitle>
        <p className="text-sm text-muted-foreground">Real-time resource usage and performance metrics</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="dashboard-metric">
            <Zap className="h-6 w-6 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{usageData.total_api_calls.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">API Calls</p>
            {usageData.trends.api_calls_trend !== 0 && (
              <div className="flex items-center justify-center gap-1 mt-1">
                {usageData.trends.api_calls_trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span className={`text-xs ${usageData.trends.api_calls_trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {usageData.trends.api_calls_trend > 0 ? '+' : ''}{usageData.trends.api_calls_trend}%
                </span>
              </div>
            )}
          </div>
          
          <div className="dashboard-metric">
            <Globe className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold">{usageData.active_sessions}</div>
            <p className="text-xs text-muted-foreground">Active Sessions</p>
            <p className="text-xs text-muted-foreground mt-1">Last 30 minutes</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="dashboard-metric">
            <Database className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{usageData.storage_used_gb}GB</div>
            <p className="text-xs text-muted-foreground">Storage Used</p>
            {usageData.trends.storage_trend !== 0 && (
              <div className="flex items-center justify-center gap-1 mt-1">
                {usageData.trends.storage_trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-blue-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-muted-foreground" />
                )}
                <span className="text-xs text-muted-foreground">
                  {usageData.trends.storage_trend > 0 ? '+' : ''}{usageData.trends.storage_trend}%
                </span>
              </div>
            )}
          </div>
          
          <div className="dashboard-metric">
            <Activity className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-2xl font-bold">{usageData.bandwidth_used_gb}GB</div>
            <p className="text-xs text-muted-foreground">Bandwidth</p>
            {usageData.trends.bandwidth_trend !== 0 && (
              <div className="flex items-center justify-center gap-1 mt-1">
                {usageData.trends.bandwidth_trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-purple-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-muted-foreground" />
                )}
                <span className="text-xs text-muted-foreground">
                  {usageData.trends.bandwidth_trend > 0 ? '+' : ''}{usageData.trends.bandwidth_trend}%
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-3">Top Features by Usage</h4>
          <div className="space-y-2">
            {usageData.top_features.map((feature, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded border hover:bg-muted/50 transition-colors">
                <span className="text-sm font-medium">{feature.name}</span>
                <Badge variant={feature.usage > 70 ? 'default' : 'secondary'}>
                  {feature.usage}%
                </Badge>
              </div>
            ))}
          </div>
          {usageData.top_features.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Feature usage data will appear as you use the platform
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UsageInsights;
