import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRealtimeAnalytics } from '@/hooks/useRealtimeAnalytics';
import { useRealtimeCollaboration } from '@/hooks/useRealtimeCollaboration';
import { useAIInsights } from '@/hooks/useAIInsights';
import { 
  Activity, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb,
  Target,
  Clock,
  Eye,
  Zap
} from 'lucide-react';

interface RealtimeDashboardProps {
  workspaceId: string;
}

const RealtimeDashboard: React.FC<RealtimeDashboardProps> = ({ workspaceId }) => {
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');
  
  const { trackUserActivity, loading, metrics } = useRealtimeAnalytics('current-workspace');

  const { 
    activeSession, 
    participants, 
    isConnected, 
    createSession,
    emitEvent: emitCollabEvent 
  } = useRealtimeCollaboration({
    workspaceId,
    sessionType: 'dashboard'
  });

  const { insights, loading: insightsLoading } = useAIInsights({
    workspaceId,
    autoRefresh: true,
    refreshInterval: 30000 // 30 seconds
  });

  // Auto-create collaboration session for dashboard viewing
  useEffect(() => {
    if (!activeSession && workspaceId) {
      createSession(`Dashboard - ${new Date().toLocaleString()}`);
    }
  }, [workspaceId, activeSession, createSession]);

  // Track dashboard view event
  useEffect(() => {
    trackUserActivity({ 
      event_type: 'dashboard_view',
      timestamp: new Date().toISOString(),
      metric: selectedMetric 
    });
  }, [selectedMetric, trackUserActivity]);

  // Handle metric selection change
  const handleMetricChange = (metric: string) => {
    setSelectedMetric(metric);
    if (isConnected) {
      emitCollabEvent('edit', { 
        type: 'metric_selection', 
        metric,
        timestamp: new Date().toISOString()
      });
    }
  };

  // Real-time metrics simulation (in a real app, this would come from your analytics)
  const realtimeMetrics = [
    { 
      name: 'Revenue', 
      value: '€67,420', 
      change: '+12.5%', 
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      name: 'Active Users', 
      value: '1,247', 
      change: '+8.2%', 
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      name: 'Conversions', 
      value: '89', 
      change: '+15.1%', 
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    { 
      name: 'Response Time', 
      value: '1.2s', 
      change: '-5.3%', 
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  // Get critical insights
  const criticalInsights = insights.filter(insight => 
    insight.priority === 'critical' || insight.priority === 'high'
  );

  // Get growth opportunities
  const opportunities = insights.filter(insight => 
    insight.category === 'opportunity' || insight.category === 'growth'
  );

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant={!loading ? "default" : "secondary"}>
            <Activity className="h-3 w-3 mr-1" />
            {!loading ? 'Live Updates Active' : 'Connecting...'}
          </Badge>
          
          {isConnected && (
            <Badge variant="outline">
              <Users className="h-3 w-3 mr-1" />
              {participants.length} Active Viewers
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            <Zap className="h-3 w-3 mr-1" />
            Real-time Analytics
          </Badge>
          <Badge variant={insightsLoading ? "secondary" : "default"} className="text-xs">
            <Lightbulb className="h-3 w-3 mr-1" />
            AI Insights {insightsLoading ? 'Loading...' : 'Active'}
          </Badge>
        </div>
      </div>

      {/* Real-time Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {realtimeMetrics.map((metric) => {
          const IconComponent = metric.icon;
          const isSelected = selectedMetric === metric.name.toLowerCase();
          
          return (
            <Card 
              key={metric.name}
              className={`cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleMetricChange(metric.name.toLowerCase())}
            >
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                    <IconComponent className={`h-4 w-4 ${metric.color}`} />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Live
                  </Badge>
                </div>
                <div className="space-y-1 mt-4">
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <p className="text-sm text-muted-foreground">{metric.name}</p>
                  <p className={`text-xs font-medium ${metric.color}`}>
                    {metric.change} from last hour
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* AI Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Critical Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            {criticalInsights.length > 0 ? (
              <div className="space-y-3">
                {criticalInsights.slice(0, 3).map((insight) => (
                  <div key={insight.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm">{insight.title}</h4>
                      <Badge 
                        variant={insight.priority === 'critical' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {insight.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {insight.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {insight.confidence_score}% confidence
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {insight.action_items.length} action items
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <AlertTriangle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No critical issues detected</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Growth Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Growth Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            {opportunities.length > 0 ? (
              <div className="space-y-3">
                {opportunities.slice(0, 3).map((insight) => (
                  <div key={insight.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm">{insight.title}</h4>
                      <Badge variant="secondary" className="text-xs">
                        {insight.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {insight.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {insight.confidence_score}% confidence
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {insight.action_items.length} recommendations
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Lightbulb className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Analyzing for opportunities...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Real-time Activity Feed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {metrics ? (
              Object.entries(metrics.departmentActivity || {}).map(([dept, activity], index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded text-sm">
                  <div className="flex items-center gap-2">
                    <Eye className="h-3 w-3 text-muted-foreground" />
                    <span className="capitalize">{dept} Activity</span>
                    <Badge variant="outline" className="text-xs">
                      {activity} events
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Live
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No recent activity
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealtimeDashboard;