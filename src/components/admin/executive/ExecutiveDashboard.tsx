
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, DollarSign, Users, Globe, Target, Award, 
  BarChart3, PieChart, Activity, Zap
} from 'lucide-react';
import BusinessIntelligenceOverview from './BusinessIntelligenceOverview';
import PredictiveAnalytics from './PredictiveAnalytics';
import CompetitorAnalysis from './CompetitorAnalysis';
import BoardReports from './BoardReports';
import AdminRouteErrorBoundary from '@/components/error/AdminRouteErrorBoundary';

const ExecutiveDashboard: React.FC = () => {
  const executiveKPIs = [
    {
      title: 'Total Revenue',
      value: '$2.4M',
      change: '+18.5%',
      trend: 'up',
      icon: <DollarSign className="h-5 w-5 text-green-600" />
    },
    {
      title: 'Active Users',
      value: '12,847',
      change: '+23.1%',
      trend: 'up',
      icon: <Users className="h-5 w-5 text-blue-600" />
    },
    {
      title: 'Market Share',
      value: '15.2%',
      change: '+2.3%',
      trend: 'up',
      icon: <Globe className="h-5 w-5 text-purple-600" />
    },
    {
      title: 'Goal Achievement',
      value: '87%',
      change: '+12%',
      trend: 'up',
      icon: <Target className="h-5 w-5 text-orange-600" />
    },
    {
      title: 'Customer Satisfaction',
      value: '4.8/5',
      change: '+0.2',
      trend: 'up',
      icon: <Award className="h-5 w-5 text-yellow-600" />
    },
    {
      title: 'Growth Rate',
      value: '31%',
      change: '+5.2%',
      trend: 'up',
      icon: <TrendingUp className="h-5 w-5 text-indigo-600" />
    }
  ];

  return (
    <div className="space-y-6">
      {/* Executive KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {executiveKPIs.map((kpi, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              {kpi.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                {kpi.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Executive Components */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminRouteErrorBoundary>
          <BusinessIntelligenceOverview />
        </AdminRouteErrorBoundary>
        <AdminRouteErrorBoundary>
          <PredictiveAnalytics />
        </AdminRouteErrorBoundary>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AdminRouteErrorBoundary>
          <CompetitorAnalysis />
        </AdminRouteErrorBoundary>
        <AdminRouteErrorBoundary>
          <BoardReports />
        </AdminRouteErrorBoundary>
      </div>

      {/* Strategic Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Strategic Business Insights
          </CardTitle>
          <CardDescription>
            AI-powered insights and recommendations for executive decision making
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-blue-900">Revenue Opportunity</h4>
              <p className="text-blue-800">Virtual office services show 45% growth potential in Q2. Consider expanding premium packages.</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-green-900">Market Expansion</h4>
              <p className="text-green-800">Lagos market penetration at 67%. Opportunity to expand to Abuja and Port Harcourt.</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-orange-900">Resource Optimization</h4>
              <p className="text-orange-800">Server utilization at 34%. Consider dynamic scaling to reduce costs by $12k/month.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExecutiveDashboard;
