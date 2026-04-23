import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Building2, Users, Calendar, TrendingUp, Plus, Bell, MessageSquare, 
  BarChart3, DollarSign, UserPlus, BookOpen, Briefcase, Globe,
  Clock, CheckCircle, AlertTriangle, Zap, Target, Award
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { CustomerOnboardingWizard } from '@/components/onboarding';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Key metrics data
  const workspaceMetrics = [
    {
      title: 'Virtual Offices Active',
      value: '47',
      change: '+12%',
      trend: 'up',
      icon: <Building2 className="h-5 w-5 text-blue-600" />
    },
    {
      title: 'Active Members',
      value: '1,847',
      change: '+23%',
      trend: 'up',
      icon: <Users className="h-5 w-5 text-green-600" />
    },
    {
      title: 'Monthly Revenue',
      value: '₦3.2M',
      change: '+18%',
      trend: 'up',
      icon: <DollarSign className="h-5 w-5 text-purple-600" />
    },
    {
      title: 'Learning Completions',
      value: '234',
      change: '+45%',
      trend: 'up',
      icon: <BookOpen className="h-5 w-5 text-orange-600" />
    }
  ];

  const quickActions = [
    {
      title: 'Book Workspace',
      description: 'Reserve virtual or physical office space',
      icon: <Building2 className="h-6 w-6" />,
      action: '/app/tools/booking'
    },
    {
      title: 'Add Team Member',
      description: 'Invite new users to your workspace',
      icon: <UserPlus className="h-6 w-6" />,
      action: '/app/tools/hr'
    },
    {
      title: 'Create Project',
      description: 'Start a new project or task',
      icon: <Briefcase className="h-6 w-6" />,
      action: '/app/tools/projects'
    },
    {
      title: 'Get Support',
      description: 'AI-powered help center & live chat',
      icon: <MessageSquare className="h-6 w-6" />,
      action: '/app/tools/support'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Customer Onboarding Wizard */}
      <CustomerOnboardingWizard />

      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome to Workcentral</h1>
          <p className="text-muted-foreground flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>Africa's Leading Workspace & Business SaaS Ecosystem</span>
          </p>
        </div>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0">
          <Button variant="outline" size="sm">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </Button>
          <Button size="sm">
            <Zap className="h-4 w-4 mr-2" />
            AI Assistant
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {workspaceMetrics.map((metric, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              {metric.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                {metric.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Access your most-used features instantly</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button 
                key={index}
                variant="outline" 
                className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-muted/50"
              >
                {action.icon}
                <span className="text-sm text-center font-medium">{action.title}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Business Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            AI Business Insights
          </CardTitle>
          <CardDescription>Smart recommendations for your business growth</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-blue-900">Growth Opportunity</h4>
              <p className="text-blue-800 text-sm">Virtual office bookings up 47% this quarter. Consider expanding Lagos locations.</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-900">Learning Engagement</h4>
              <p className="text-green-800 text-sm">Business Formation course has 89% completion rate. Great content performance!</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-orange-900">CRM Performance</h4>
              <p className="text-orange-800 text-sm">Lead conversion increased 23%. Your sales team is exceeding targets.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Banner */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">🚀 Powering Africa's Business Future</h3>
              <p className="text-muted-foreground">
                Join 10,000+ businesses across Nigeria, Ghana, Kenya, and South Africa using Workcentral
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">Enterprise Ready</Badge>
              <Badge variant="secondary">AI-Powered</Badge>
              <Badge variant="secondary">Multi-Tenant</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;