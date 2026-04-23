
import React from 'react';
import { DashboardCard } from '@/components/dashboard/DashboardCard';
import DashboardNavigation from '@/components/navigation/DashboardNavigation';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { useWorkspaceSetup } from '@/hooks/useWorkspaceSetup';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  Target
} from 'lucide-react';

interface CustomerDashboardProps {
  defaultTab?: string;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ defaultTab = 'overview' }) => {
  const { user } = useAuth();
  const { currentUserRole } = useUnifiedRoleAccess();
  const { activeWorkspace } = useWorkspaceSetup();

  const workspaceName = activeWorkspace?.name || 'Your Workspace';
  const userName = user?.user_metadata?.first_name || user?.email?.split('@')[0] || 'User';

  // Dashboard metrics
  const dashboardStats = [
    {
      title: 'Active Projects',
      value: '8',
      icon: Target,
      trend: { value: 12.5, direction: 'up' as const, label: 'from last week' },
      badge: { text: '2 Due Soon', variant: 'secondary' as const }
    },
    {
      title: 'Team Members',
      value: '12',
      icon: Users,
      trend: { value: 8.3, direction: 'up' as const, label: 'this month' }
    },
    {
      title: 'Documents',
      value: '47',
      icon: FileText,
      badge: { text: '5 Recent', variant: 'outline' as const }
    },
    {
      title: 'Tasks Completed',
      value: '156',
      icon: CheckCircle,
      trend: { value: 23.1, direction: 'up' as const, label: 'this week' }
    }
  ];

  // Recent activities
  const recentActivities = [
    {
      title: 'Pending Tasks',
      value: '15',
      icon: Clock,
      badge: { text: 'Due Today', variant: 'destructive' as const }
    },
    {
      title: 'Upcoming Meetings',
      value: '4',
      icon: Calendar,
      badge: { text: 'This Week', variant: 'secondary' as const }
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        {/* Welcome Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back, {userName}!
              </h1>
              <p className="text-muted-foreground mt-2">
                Manage your business services and team from your dashboard
              </p>
              {activeWorkspace && (
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-sm text-muted-foreground">Active workspace:</span>
                  <Badge variant="outline">{workspaceName}</Badge>
                </div>
              )}
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="capitalize">
                {currentUserRole || 'Member'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardStats.map((stat) => (
            <DashboardCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              badge={stat.badge}
              variant="metric"
            />
          ))}
        </div>

        {/* Recent Activities */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recentActivities.map((activity) => (
            <DashboardCard
              key={activity.title}
              title={activity.title}
              value={activity.value}
              icon={activity.icon}
              badge={activity.badge}
              variant="metric"
            />
          ))}
        </div>

        {/* Main Navigation */}
        <div>
          <h2 className="text-xl font-semibold mb-6">Business Services</h2>
          <DashboardNavigation />
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
