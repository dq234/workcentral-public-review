import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  UserCheck, 
  Clock, 
  Shield,
  AlertTriangle,
  Calendar,
  TrendingUp,
  Activity
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

export const VisitorDashboard = () => {
  const { 
    visitors, 
    preregistrations, 
    securityChecks,
    getActiveVisitors,
    getPendingPreregistrations,
    getTodaysVisitors,
    getSecurityAlerts,
    isLoading 
  } = useReceptionData();

  const todaysVisitors = getTodaysVisitors();
  const activeVisitors = getActiveVisitors();
  const pendingPreregistrations = getPendingPreregistrations();
  const securityAlerts = getSecurityAlerts();

  if (isLoading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Visitor Management Dashboard</h2>
        <p className="text-muted-foreground">Real-time visitor tracking and reception management</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visitors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysVisitors.length}</div>
            <p className="text-xs text-muted-foreground">Active today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently In Building</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeVisitors.length}</div>
            <Progress value={Math.min((activeVisitors.length / 50) * 100, 100)} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Pre-registrations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingPreregistrations.length}</div>
            <p className="text-xs text-muted-foreground">Require approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Alerts</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{securityAlerts.length}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Visitors */}
      <Card>
        <CardHeader>
          <CardTitle>Currently In Building</CardTitle>
          <CardDescription>Visitors currently checked in</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeVisitors.length === 0 ? (
              <p className="text-sm text-muted-foreground">No visitors currently in building</p>
            ) : (
              activeVisitors.slice(0, 5).map((visitor) => (
                <div key={visitor.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{visitor.first_name} {visitor.last_name}</p>
                      <p className="text-xs text-muted-foreground">{visitor.company} • {visitor.purpose_of_visit}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Check Out</Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};