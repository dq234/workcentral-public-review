import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BarChart3, 
  Users, 
  Clock, 
  TrendingUp, 
  Activity,
  Target,
  Zap,
  TrendingDown,
  Building,
  Eye
} from 'lucide-react';
import { useWorkspaceAnalytics } from '@/hooks/analytics/useWorkspaceAnalytics';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

interface OrganizationWorkspaceAnalyticsProps {
  className?: string;
}

export const OrganizationWorkspaceAnalytics: React.FC<OrganizationWorkspaceAnalyticsProps> = ({ className }) => {
  const { analyticsData, isLoading } = useWorkspaceAnalytics();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization Analytics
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
            <Building className="h-5 w-5" />
            Organization Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No organization data available. Set up your workspace to view analytics.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization Analytics
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Organization-wide performance and usage insights
          </p>
        </div>
        <Button 
          size="sm" 
          variant="outline"
          onClick={() => navigate('/app/admin/analytics')}
          className="gap-2"
        >
          <Eye className="h-4 w-4" />
          View Details
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Organization Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Total Members</span>
            </div>
            <div className="text-2xl font-bold">{analyticsData.collaboration.totalMembers}</div>
            <Badge variant="secondary" className="text-xs">
              {analyticsData.collaboration.activeMembers} active
            </Badge>
          </div>

          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-2">
              <Activity className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Weekly Activity</span>
            </div>
            <div className="text-2xl font-bold">{analyticsData.weeklyActivity.current}</div>
            <div className="flex items-center justify-center gap-1">
              {analyticsData.weeklyActivity.change >= 0 ? (
                <TrendingUp className="h-3 w-3 text-success" />
              ) : (
                <TrendingDown className="h-3 w-3 text-destructive" />
              )}
              <span className={`text-xs ${analyticsData.weeklyActivity.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                {analyticsData.weeklyActivity.change >= 0 ? '+' : ''}{analyticsData.weeklyActivity.change}%
              </span>
            </div>
          </div>

          <div className="space-y-2 text-center">
            <div className="flex items-center justify-center gap-2">
              <Target className={`h-4 w-4 ${
                analyticsData.productivity.trend === 'up' ? 'text-success' : 
                analyticsData.productivity.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
              }`} />
              <span className="text-sm font-medium">Productivity</span>
            </div>
            <div className="text-2xl font-bold">{analyticsData.productivity.score}%</div>
            <div className="text-xs text-muted-foreground">
              {analyticsData.productivity.completed}/{analyticsData.productivity.tasks} tasks
            </div>
          </div>
        </div>

        {/* Tool Usage Overview */}
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Top Tool Usage
          </h4>
          {analyticsData.toolUsage.length > 0 ? (
            <div className="space-y-3">
              {analyticsData.toolUsage.slice(0, 3).map((tool) => (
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

        {/* Team Engagement */}
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team Engagement
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Overall Engagement</span>
              <span className="text-sm font-medium">{analyticsData.collaboration.engagement}%</span>
            </div>
            <Progress value={analyticsData.collaboration.engagement} className="h-2" />
            <div className="text-xs text-muted-foreground">
              Based on activity, collaboration, and task completion rates
            </div>
          </div>
        </div>

        {/* Organization Insights */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Organization Insights
          </h4>
          {analyticsData.insights.length > 0 ? (
            <div className="space-y-2">
              {analyticsData.insights.slice(0, 2).map((insight, index) => (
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
                Analyzing organization data to provide insights...
              </p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t">
          <Button size="sm" onClick={() => navigate('/app/admin/analytics')}>
            Full Analytics
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/user-management')}>
            Manage Users
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/settings')}>
            Organization Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};