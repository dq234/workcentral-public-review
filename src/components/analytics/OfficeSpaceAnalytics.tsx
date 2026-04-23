import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Building, Calendar, Package, MapPin, Clock } from 'lucide-react';

interface OfficeSpaceAnalyticsProps {
  filters: any;
}

export const OfficeSpaceAnalytics: React.FC<OfficeSpaceAnalyticsProps> = ({ filters }) => {
  // Empty data — populated when real booking/space data is available
  const bookingData: { date: string; meetings: number; coworking: number; private: number }[] = [];

  const utilizationData: { name: string; utilization: number; bookings: number }[] = [];

  const addressServices: { service: string; count: number; trend: string }[] = [];

  const peakHours: { time: string; bookings: number }[] = [];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold">142</p>
                <p className="text-xs text-green-600">+18% vs last month</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Utilization</p>
                <p className="text-2xl font-bold">67%</p>
                <p className="text-xs text-green-600">+5% vs last month</p>
              </div>
              <Building className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Mail Services</p>
                <p className="text-2xl font-bold">88</p>
                <p className="text-xs text-blue-600">+12% vs last month</p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Peak Hour</p>
                <p className="text-2xl font-bold">2-3 PM</p>
                <p className="text-xs text-muted-foreground">18 bookings</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Booking Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bookingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <Bar dataKey="meetings" stackId="a" fill="#3B82F6" name="Meeting Rooms" />
              <Bar dataKey="coworking" stackId="a" fill="#10B981" name="Coworking" />
              <Bar dataKey="private" stackId="a" fill="#F59E0B" name="Private Office" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Room Utilization */}
        <Card>
          <CardHeader>
            <CardTitle>Room Utilization Rates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {utilizationData.map((room, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{room.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={room.utilization > 70 ? 'default' : 'secondary'}>
                      {room.utilization}%
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {room.bookings} bookings
                    </span>
                  </div>
                </div>
                <Progress value={room.utilization} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Peak Booking Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="bookings" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Address Services */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Virtual Address Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {addressServices.map((service, index) => (
              <div key={index} className="p-4 rounded-lg border bg-card">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">{service.service}</p>
                  <p className="text-2xl font-bold mb-1">{service.count}</p>
                  <Badge 
                    variant={service.trend.startsWith('+') ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {service.trend}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Space Optimization Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-sm font-medium text-blue-800">Peak Hour Management</p>
              <p className="text-xs text-blue-600 mt-1">
                Consider extending Conference Room A availability during 2-3 PM peak hours
              </p>
            </div>
            <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
              <p className="text-sm font-medium text-orange-800">Underutilized Spaces</p>
              <p className="text-xs text-orange-600 mt-1">
                Private Office 1 has 45% utilization - consider promotional offers or flexible pricing
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-50 border border-green-200">
              <p className="text-sm font-medium text-green-800">Cost Optimization</p>
              <p className="text-xs text-green-600 mt-1">
                Your current booking pattern could save $320/month with a different plan structure
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};