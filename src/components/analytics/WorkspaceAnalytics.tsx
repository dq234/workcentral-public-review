import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  Users, 
  Clock, 
  TrendingUp, 
  Activity,
  Target,
  Zap,
  TrendingDown
} from 'lucide-react';
import { useWorkspaceAnalytics } from '@/hooks/analytics/useWorkspaceAnalytics';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface WorkspaceAnalyticsProps {
  className?: string;
}

export const WorkspaceAnalytics: React.FC<WorkspaceAnalyticsProps> = ({ className }) => {
  const { analyticsData, isLoading } = useWorkspaceAnalytics();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Workspace Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2 text-muted-foreground">Loading analytics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analyticsData.collaboration.totalMembers) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Workspace Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No active workspace or data available
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Workspace Analytics
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Real-time performance insights and usage metrics
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Tool Usage */}
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Tool Usage
          </h4>
          {analyticsData.toolUsage.length > 0 ? (
            <div className="space-y-3">
              {analyticsData.toolUsage.map((tool) => (
                <div key={tool.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{tool.name}</span>
                    <span className="text-sm text-muted-foreground">{tool.usage}%</span>
                  </div>
                  <Progress value={tool.usage} className="h-2" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No tool usage data available</p>
          )}
        </div>

        {/* Activity Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Weekly Activity</span>
            </div>
            <div className="text-2xl font-bold">{analyticsData.weeklyActivity.current}</div>
            <div className="flex items-center gap-1">
              {analyticsData.weeklyActivity.change >= 0 ? (
                <TrendingUp className="h-3 w-3 text-success" />
              ) : (
                <TrendingDown className="h-3 w-3 text-destructive" />
              )}
              <span className={`text-sm ${analyticsData.weeklyActivity.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                {analyticsData.weeklyActivity.change >= 0 ? '+' : ''}{analyticsData.weeklyActivity.change}%
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Target className={`h-4 w-4 ${
                analyticsData.productivity.trend === 'up' ? 'text-success' : 
                analyticsData.productivity.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
              }`} />
              <span className="text-sm font-medium">Productivity</span>
            </div>
            <div className="text-2xl font-bold">{analyticsData.productivity.score}%</div>
            <div className="text-sm text-muted-foreground">
              {analyticsData.productivity.completed}/{analyticsData.productivity.tasks} tasks
            </div>
          </div>
        </div>

        {/* Team Collaboration */}
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team Collaboration
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Active Members</span>
              <Badge variant="secondary">
                {analyticsData.collaboration.activeMembers}/{analyticsData.collaboration.totalMembers}
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">Engagement Score</span>
                <span className="text-sm font-medium">{analyticsData.collaboration.engagement}%</span>
              </div>
              <Progress value={analyticsData.collaboration.engagement} className="h-2" />
            </div>
          </div>
        </div>

        {/* Quick Insights */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Quick Insights
          </h4>
          {analyticsData.insights.length > 0 ? (
            <div className="space-y-2">
              {analyticsData.insights.map((insight, index) => (
                <div key={index} className={`p-3 rounded-lg border ${
                  insight.type === 'success' ? 'bg-success/10 border-success/20' :
                  insight.type === 'warning' ? 'bg-destructive/10 border-destructive/20' :
                  'bg-primary/10 border-primary/20'
                }`}>
                  <p className={`text-sm ${
                    insight.type === 'success' ? 'text-success' :
                    insight.type === 'warning' ? 'text-destructive' :
                    'text-primary'
                  }`}>
                    {insight.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 bg-muted/50 rounded-lg border">
              <p className="text-sm text-muted-foreground">
                Gathering insights from your workspace activity...
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};