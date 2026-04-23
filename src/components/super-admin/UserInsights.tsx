import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, TrendingUp, AlertTriangle, Crown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface UserInsightsProps {
  className?: string;
}

const UserInsights: React.FC<UserInsightsProps> = ({ className }) => {
  const { data: insights, isLoading, error } = useQuery({
    queryKey: ['user-insights'],
    queryFn: async () => {
      // Get user count by role
      const { data: roleStats, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('is_active', true);

      if (roleError) throw roleError;

      // Get recent user registrations
      const { data: recentUsers, error: usersError } = await supabase
        .from('profiles')
        .select('created_at')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      // Get total user count
      const { count: totalUsers, error: countError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      if (countError) throw countError;

      // Get workspace count
      const { count: totalWorkspaces, error: workspaceError } = await supabase
        .from('workspaces')
        .select('*', { count: 'exact', head: true });

      if (workspaceError) throw workspaceError;

      // Process role statistics
      const roleDistribution = roleStats?.reduce((acc: any, role) => {
        acc[role.role] = (acc[role.role] || 0) + 1;
        return acc;
      }, {}) || {};

      return {
        totalUsers: totalUsers || 0,
        totalWorkspaces: totalWorkspaces || 0,
        newUsersThisWeek: recentUsers?.length || 0,
        roleDistribution,
        dailyGrowth: recentUsers ? Math.round((recentUsers.length / 7) * 10) / 10 : 0
      };
    },
    refetchInterval: 60000, // Refresh every minute
  });

  const { data: platformInsights, isLoading: insightsLoading } = useQuery({
    queryKey: ['platform-insights-table'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('platform_insights')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      return data || [];
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  if (isLoading || insightsLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Insights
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

  if (error || !insights) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Unable to load user insights</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-red-100 text-red-800';
      case 'admin':
        return 'bg-orange-100 text-orange-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      case 'member':
        return 'bg-green-100 text-green-800';
      case 'trial':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Crown className="h-3 w-3" />;
      case 'admin':
        return <AlertTriangle className="h-3 w-3" />;
      default:
        return <Users className="h-3 w-3" />;
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* User Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{insights.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{insights.totalWorkspaces}</div>
              <p className="text-xs text-muted-foreground">Workspaces</p>
            </div>
          </div>

          {/* Growth Metrics */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">New Users (7 days)</span>
              <Badge className="bg-green-100 text-green-800">
                <TrendingUp className="h-3 w-3 mr-1" />
                {insights.newUsersThisWeek}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Daily Growth Rate</span>
              <Badge variant="outline">
                {insights.dailyGrowth} users/day
              </Badge>
            </div>
          </div>

          {/* Role Distribution */}
          <div>
            <h4 className="text-sm font-medium mb-3">Role Distribution</h4>
            <div className="space-y-2">
              {Object.entries(insights.roleDistribution).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getRoleIcon(role)}
                    <span className="text-sm capitalize">{role.replace('_', ' ')}</span>
                  </div>
                  <Badge className={`text-xs ${getRoleBadgeColor(role)}`}>
                    {count as number}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Insights */}
          {platformInsights && platformInsights.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3">AI Insights</h4>
              <div className="space-y-2">
                {platformInsights.map((insight) => (
                  <div key={insight.id} className="p-3 rounded-lg border bg-muted/50">
                    <div className="flex items-center justify-between mb-1">
                      <h5 className="text-sm font-medium">{insight.title}</h5>
                      <Badge className={`text-xs ${getPriorityBadgeColor(insight.priority)}`}>
                        {insight.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {insight.description}
                    </p>
                    {insight.confidence_score && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          {insight.confidence_score}% confidence
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserInsights;