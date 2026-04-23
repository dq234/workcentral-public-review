import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Target,
  Activity,
  Users,
  Timer,
  Zap,
  Award
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SLAMetric {
  name: string;
  target: number;
  current: number;
  unit: string;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  change: string;
}

interface TeamPerformance {
  agentName: string;
  ticketsResolved: number;
  avgResolutionTime: number;
  customerSatisfaction: number;
  slaCompliance: number;
  status: 'online' | 'offline' | 'break';
}

export const EnhancedSLADashboard: React.FC = () => {
  const slaMetrics: SLAMetric[] = [
    {
      name: 'First Response Time',
      target: 2,
      current: 1.8,
      unit: 'hours',
      status: 'excellent',
      trend: 'down',
      change: '-10%'
    },
    {
      name: 'Resolution Time',
      target: 24,
      current: 18.5,
      unit: 'hours',
      status: 'good',
      trend: 'down',
      change: '-23%'
    },
    {
      name: 'Customer Satisfaction',
      target: 90,
      current: 94,
      unit: '%',
      status: 'excellent',
      trend: 'up',
      change: '+4%'
    },
    {
      name: 'SLA Compliance',
      target: 95,
      current: 98,
      unit: '%',
      status: 'excellent',
      trend: 'up',
      change: '+3%'
    },
    {
      name: 'Escalation Rate',
      target: 5,
      current: 3.2,
      unit: '%',
      status: 'excellent',
      trend: 'down',
      change: '-36%'
    },
    {
      name: 'Reopened Tickets',
      target: 10,
      current: 7,
      unit: '%',
      status: 'good',
      trend: 'down',
      change: '-30%'
    }
  ];

  const teamPerformance: TeamPerformance[] = [
    {
      agentName: 'Sarah Johnson',
      ticketsResolved: 42,
      avgResolutionTime: 16.2,
      customerSatisfaction: 96,
      slaCompliance: 99,
      status: 'online'
    },
    {
      agentName: 'Mike Wilson',
      ticketsResolved: 38,
      avgResolutionTime: 18.7,
      customerSatisfaction: 92,
      slaCompliance: 97,
      status: 'online'
    },
    {
      agentName: 'Lisa Chen',
      ticketsResolved: 35,
      avgResolutionTime: 20.1,
      customerSatisfaction: 89,
      slaCompliance: 94,
      status: 'break'
    },
    {
      agentName: 'Alex Rodriguez',
      ticketsResolved: 41,
      avgResolutionTime: 17.5,
      customerSatisfaction: 95,
      slaCompliance: 98,
      status: 'online'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
      case 'good':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'warning':
        return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <Award className="h-4 w-4 text-emerald-600" />;
      case 'good':
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'warning':
        return <Clock className="h-4 w-4 text-orange-600" />;
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-emerald-600" />;
      case 'down':
        return <TrendingDown className="h-3 w-3 text-emerald-600" />;
      default:
        return <Activity className="h-3 w-3 text-gray-600" />;
    }
  };

  const getTeamStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-100 text-emerald-800';
      case 'break':
        return 'bg-orange-100 text-orange-800';
      case 'offline':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* SLA Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-blue-600" />
            SLA Performance Dashboard
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Export Report
            </Button>
            <Button size="sm">
              <Zap className="h-4 w-4 mr-2" />
              Real-time View
            </Button>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {slaMetrics.map((metric, index) => (
            <Card key={index} className={cn('border-2', getStatusColor(metric.status))}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                  {getStatusIcon(metric.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-end gap-2">
                    <span className="text-2xl font-bold">
                      {metric.current}{metric.unit}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {metric.target}{metric.unit}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {getTrendIcon(metric.trend)}
                    <span className="text-sm font-medium text-emerald-600">
                      {metric.change} this week
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        metric.status === 'excellent' ? 'bg-emerald-500' :
                        metric.status === 'good' ? 'bg-blue-500' :
                        metric.status === 'warning' ? 'bg-orange-500' : 'bg-red-500'
                      )}
                      style={{ 
                        width: `${Math.min((metric.current / metric.target) * 100, 100)}%` 
                      }}
                    />
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    {((metric.current / metric.target) * 100).toFixed(1)}% of target
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Team Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            Team Performance & SLA Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {teamPerformance.map((agent, index) => (
              <div key={index} className="p-4 border rounded-lg bg-background hover:bg-accent/50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {agent.agentName.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{agent.agentName}</h3>
                      <Badge className={getTeamStatusColor(agent.status)}>
                        {agent.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-lg">{agent.ticketsResolved}</div>
                      <div className="text-muted-foreground">Resolved</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-lg">{agent.avgResolutionTime}h</div>
                      <div className="text-muted-foreground">Avg Time</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-lg">{agent.customerSatisfaction}%</div>
                      <div className="text-muted-foreground">CSAT</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-lg">{agent.slaCompliance}%</div>
                      <div className="text-muted-foreground">SLA</div>
                    </div>
                  </div>
                </div>
                
                {/* Performance indicators */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-2 bg-emerald-50 rounded">
                    <div className="text-xs text-emerald-700 font-medium">Response Time</div>
                    <div className="text-sm font-semibold text-emerald-800">
                      {agent.avgResolutionTime < 20 ? 'Excellent' : 'Good'}
                    </div>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <div className="text-xs text-blue-700 font-medium">Customer Feedback</div>
                    <div className="text-sm font-semibold text-blue-800">
                      {agent.customerSatisfaction > 93 ? 'Outstanding' : 'Good'}
                    </div>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded">
                    <div className="text-xs text-purple-700 font-medium">SLA Status</div>
                    <div className="text-sm font-semibold text-purple-800">
                      {agent.slaCompliance > 97 ? 'Exceeds' : 'Meets'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SLA Alerts and Recommendations */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              SLA Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-white rounded border border-orange-200">
              <div className="font-medium text-orange-800">Approaching Deadline</div>
              <div className="text-sm text-orange-600">
                3 tickets have less than 2 hours to meet SLA targets
              </div>
            </div>
            <div className="p-3 bg-white rounded border border-red-200">
              <div className="font-medium text-red-800">SLA Breach Risk</div>
              <div className="text-sm text-red-600">
                1 high-priority ticket may breach 24h resolution SLA
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50">
          <CardHeader>
            <CardTitle className="text-emerald-800 flex items-center gap-2">
              <Target className="h-5 w-5" />
              Performance Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-white rounded border border-emerald-200">
              <div className="font-medium text-emerald-800">Excellent Performance</div>
              <div className="text-sm text-emerald-600">
                Team exceeded all SLA targets this week. Customer satisfaction up 4%
              </div>
            </div>
            <div className="p-3 bg-white rounded border border-blue-200">
              <div className="font-medium text-blue-800">Optimization Opportunity</div>
              <div className="text-sm text-blue-600">
                Consider redistributing workload to maintain performance levels
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};