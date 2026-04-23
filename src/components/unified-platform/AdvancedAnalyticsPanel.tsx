import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  DollarSign,
  Calendar,
  MapPin,
  Activity
} from 'lucide-react';
import { useUnifiedPlatformAdvanced } from '@/hooks/useUnifiedPlatformAdvanced';
import { AdvancedAnalytics, ProspectPipelineData } from '@/types/unified-platform';

interface AdvancedAnalyticsPanelProps {
  selectedLocationId?: string;
}

export const AdvancedAnalyticsPanel: React.FC<AdvancedAnalyticsPanelProps> = ({
  selectedLocationId
}) => {
  const { getAdvancedAnalytics, getProspectPipeline, loading } = useUnifiedPlatformAdvanced();
  
  const [analytics, setAnalytics] = useState<AdvancedAnalytics | null>(null);
  const [pipelineData, setPipelineData] = useState<ProspectPipelineData | null>(null);
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const fetchData = async () => {
      const [analyticsData, pipelineResult] = await Promise.all([
        getAdvancedAnalytics(selectedLocationId, dateRange),
        getProspectPipeline(selectedLocationId)
      ]);
      
      setAnalytics(analyticsData);
      setPipelineData(pipelineResult);
    };

    fetchData();
  }, [selectedLocationId, dateRange]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getBookingSuccessRate = () => {
    if (!analytics) return 0;
    const total = analytics.totalBookings;
    const successful = analytics.completedBookings;
    return total > 0 ? Math.round((successful / total) * 100) : 0;
  };

  const getNoShowRate = () => {
    if (!analytics) return 0;
    const total = analytics.totalBookings;
    const noShows = analytics.noShowBookings;
    return total > 0 ? Math.round((noShows / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading advanced analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {analytics?.totalBookings || 0}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              Last 30 days
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getBookingSuccessRate()}%
            </div>
            <div className="text-xs text-muted-foreground">
              {analytics?.completedBookings || 0} completed bookings
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {Math.round(analytics?.averageBookingDuration || 0)}m
            </div>
            <div className="text-xs text-muted-foreground">
              Average booking length
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">No-Show Rate</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {getNoShowRate()}%
            </div>
            <div className="text-xs text-muted-foreground">
              {analytics?.noShowBookings || 0} no-shows
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Services */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Popular Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.popularServices && analytics.popularServices.length > 0 ? (
              <div className="space-y-4">
                {analytics.popularServices.slice(0, 5).map((service, index) => (
                  <div key={service.service} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        #{index + 1}
                      </Badge>
                      <span className="capitalize">
                        {service.service.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-medium">{service.count} bookings</div>
                      <div className="w-20 bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full"
                          style={{ 
                            width: `${(service.count / (analytics.popularServices[0]?.count || 1)) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No service data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Peak Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics?.peakHours && analytics.peakHours.length > 0 ? (
              <div className="space-y-4">
                {analytics.peakHours.slice(0, 6).map((hour, index) => (
                  <div key={hour.hour} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        #{index + 1}
                      </Badge>
                      <span>
                        {hour.hour.toString().padStart(2, '0')}:00 - {(hour.hour + 1).toString().padStart(2, '0')}:00
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-medium">{hour.bookings} bookings</div>
                      <div className="w-16 bg-muted rounded-full h-2">
                        <div 
                          className="bg-orange-500 h-2 rounded-full"
                          style={{ 
                            width: `${(hour.bookings / (analytics.peakHours[0]?.bookings || 1)) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No peak hour data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Prospect Pipeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Prospect Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pipelineData ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {pipelineData.totalProspects}
                    </div>
                    <div className="text-xs text-muted-foreground">Total Prospects</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {pipelineData.conversionRate}%
                    </div>
                    <div className="text-xs text-muted-foreground">Conversion Rate</div>
                  </div>
                </div>
                
                {pipelineData.recentActivities.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Recent Activities</h4>
                    <div className="space-y-2">
                      {pipelineData.recentActivities.slice(0, 3).map((activity, index) => (
                        <div key={index} className="text-sm p-2 bg-muted rounded">
                          <div className="font-medium capitalize">
                            {activity.activity_type.replace('_', ' ')}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(activity.activity_date).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No prospect data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(analytics?.revenueMetrics.totalRevenue || 0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Revenue</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold">
                    {formatCurrency(analytics?.revenueMetrics.averageRevenuePerBooking || 0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg per Booking</div>
                </div>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Monthly Growth</div>
                <div className="flex items-center justify-center gap-1">
                  {(analytics?.revenueMetrics.monthlyGrowth || 0) >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={`font-medium ${
                    (analytics?.revenueMetrics.monthlyGrowth || 0) >= 0 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {Math.abs(analytics?.revenueMetrics.monthlyGrowth || 0)}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};