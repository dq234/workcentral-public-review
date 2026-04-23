
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, UserMinus, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useUserAnalytics } from '@/hooks/dashboard/useDashboardData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface CustomerAnalyticsProps {
  className?: string;
}

// Defensive helper for null/NaN values
const safeNumber = (value: number | null | undefined, fallback = 0) =>
  typeof value === 'number' && !isNaN(value) ? value : fallback;

export const CustomerAnalytics: React.FC<CustomerAnalyticsProps> = ({ className }) => {
  const { data: analytics, isLoading, error } = useUserAnalytics();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Customer Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading customer analytics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !analytics) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Customer Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Unable to load customer analytics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const churnRate = analytics.user_retention !== null 
    ? Math.max(0, 100 - safeNumber(analytics.user_retention)) 
    : null;
  const npsScore: number | null = null; // Survey integration pending

  const totalUsers = safeNumber(analytics.total_users);
  const activeUsers = safeNumber(analytics.active_users);
  const activeRate = totalUsers > 0 
    ? ((activeUsers / totalUsers) * 100).toFixed(1) 
    : 'N/A';

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Customer Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Total Customers</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{activeUsers}</div>
            <p className="text-xs text-muted-foreground">Active Users</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {churnRate !== null ? `${churnRate.toFixed(1)}%` : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">Churn Rate</p>
          </div>
          {npsScore !== null && (
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{npsScore}</div>
              <p className="text-xs text-muted-foreground">NPS Score</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Monthly User Growth
            </h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.monthly_growth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="users" fill="#3b82f6" name="New Users" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Star className="h-4 w-4" />
              User Retention Trend
            </h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analytics.monthly_growth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="active" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  name="Retention Rate"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Badge className="bg-green-100 text-green-800">
            <TrendingUp className="h-3 w-3 mr-1" />
            {typeof activeRate === 'string' ? activeRate : `+${activeRate}%`} active rate
          </Badge>
          <Badge className="bg-blue-100 text-blue-800">
            Retention: {analytics.user_retention !== null ? `${analytics.user_retention}%` : 'N/A'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

export default CustomerAnalytics;
