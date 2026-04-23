import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSecurityMonitoring } from '@/hooks/security/useSecurityMonitoring';
import { useSecurity } from './SecurityProvider';
import { AlertTriangle, Shield, Eye, Clock, Download } from 'lucide-react';

export const SecurityDashboard: React.FC = () => {
  const { events, metrics, loading, generateSecurityReport } = useSecurityMonitoring();
  const { sessionTimeLeft, sessionValid } = useSecurity();

  const formatTimeLeft = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Shield className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Loading security data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Security Status</CardTitle>
          <CardDescription>Real-time security monitoring</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Session Time</p>
              <p className="text-2xl font-bold">
                {sessionValid ? formatTimeLeft(sessionTimeLeft) : 'Invalid'}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Threat Level</p>
              <Badge variant={metrics?.threatLevel === 'low' ? 'secondary' : 'destructive'}>
                {metrics?.threatLevel?.toUpperCase() || 'LOW'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Security Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent events</p>
            ) : (
              events.slice(0, 5).map((event) => (
                <div key={event.id} className="border-l-2 border-border pl-3 py-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">{event.event_type}</span>
                    <Badge variant="outline" className="text-xs">{event.severity}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(event.created_at).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecurityDashboard;