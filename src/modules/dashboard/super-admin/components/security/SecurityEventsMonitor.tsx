import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, AlertTriangle, Eye, Filter, RefreshCw } from 'lucide-react';
import { useSecurityEvents, useSecurityMetrics } from '@/hooks/dashboard/useSecurityData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const SecurityEventsMonitor: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  
  const { data: events = [], isLoading: eventsLoading, refetch: refetchEvents } = useSecurityEvents(timeframe);
  const { data: metrics, isLoading: metricsLoading } = useSecurityMetrics();

  const filteredEvents = events.filter(event => 
    selectedSeverity === 'all' || event.severity === selectedSeverity
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'authentication_failure':
        return <AlertTriangle className="h-4 w-4" />;
      case 'unauthorized_access':
        return <Shield className="h-4 w-4" />;
      default:
        return <Eye className="h-4 w-4" />;
    }
  };

  if (eventsLoading || metricsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Events Monitor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading security events...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Events Monitor
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchEvents()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Security Metrics Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-600">{metrics?.critical_events || 0}</div>
            <p className="text-xs text-red-600">Critical Events</p>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg border border-orange-200">
            <div className="text-2xl font-bold text-orange-600">{metrics?.failed_logins || 0}</div>
            <p className="text-xs text-orange-600">Failed Logins</p>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{metrics?.active_sessions || 0}</div>
            <p className="text-xs text-blue-600">Active Sessions</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600">{metrics?.total_events || 0}</div>
            <p className="text-xs text-green-600">Total Events (24h)</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <Select value={timeframe} onValueChange={(value: '24h' | '7d' | '30d') => setTimeframe(value)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Events List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No security events found for the selected criteria</p>
            </div>
          ) : (
            filteredEvents.map((event) => (
              <div key={event.id} className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getEventIcon(event.event_type)}
                    <h4 className="font-semibold text-sm">{event.event_type.replace(/_/g, ' ').toUpperCase()}</h4>
                    <Badge className={`text-xs ${getSeverityColor(event.severity)}`}>
                      {event.severity}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(event.created_at).toLocaleString()}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  {event.ip_address && (
                    <div>
                      <span className="font-medium">IP: </span>
                      <span className="text-muted-foreground">{event.ip_address}</span>
                    </div>
                  )}
                  {event.user_id && (
                    <div>
                      <span className="font-medium">User ID: </span>
                      <span className="text-muted-foreground font-mono text-xs">{event.user_id.slice(0, 8)}...</span>
                    </div>
                  )}
                  {event.user_agent && (
                    <div className="md:col-span-1">
                      <span className="font-medium">User Agent: </span>
                      <span className="text-muted-foreground text-xs">{event.user_agent.slice(0, 40)}...</span>
                    </div>
                  )}
                </div>

                {event.event_data && Object.keys(event.event_data).length > 0 && (
                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <span className="font-medium">Details: </span>
                    <code className="text-muted-foreground">{JSON.stringify(event.event_data, null, 2)}</code>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityEventsMonitor;