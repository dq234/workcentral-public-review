import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, Eye, Lock, Activity, Bug, Play, Plus } from 'lucide-react';
import { useSecurityManagement } from '@/hooks/useSecurityManagement';

interface SecurityManagementPanelProps {
  userRole?: string;
}

export function SecurityManagementPanel({ userRole }: SecurityManagementPanelProps) {
  const { 
    overview, 
    events, 
    incidents, 
    auditLogs,
    threats,
    isLoading, 
    error 
  } = useSecurityManagement();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading security data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-destructive">Error loading security data: {error}</div>
      </div>
    );
  }

  const getSecurityStatusColor = (status: string) => {
    switch (status) {
      case 'secure': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Security Status Alert */}
      {overview?.security_status && overview.security_status !== 'secure' && (
        <Alert className={overview.security_status === 'critical' ? 'border-red-500' : 'border-yellow-500'}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Security status: <strong>{overview.security_status}</strong>. 
            {overview.security_status === 'critical' 
              ? ' Immediate attention required.'
              : ' Please review security events.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Status</CardTitle>
            <div className={`h-3 w-3 rounded-full ${getSecurityStatusColor(overview?.security_status)}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{overview?.security_status || 'Unknown'}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.events?.total_24h || 0} events in 24h
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Incidents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.incidents?.open || 0}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.incidents?.critical || 0} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threat Detection</CardTitle>
            <Bug className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.threats?.active || 0}</div>
            <p className="text-xs text-muted-foreground">
              {overview?.threats?.mitigation_rate || 0}% mitigated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview?.audits?.compliance_score || 0}%</div>
            <p className="text-xs text-muted-foreground">
              {overview?.audits?.high_severity || 0} high severity findings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="events" className="space-y-4">
        <TabsList>
          <TabsTrigger value="events">Security Events</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="threats">Threat Detection</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          <TabsTrigger value="scan">Security Scan</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recent Security Events</h3>
            <Button>
              <Eye className="h-4 w-4 mr-2" />
              View All
            </Button>
          </div>
          
          <div className="grid gap-3">
            {events?.slice(0, 10).map((event: any) => (
              <Card key={event.id}>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{event.event_type}</h4>
                        <Badge variant={event.severity === 'critical' ? 'destructive' : 
                               event.severity === 'high' ? 'default' : 'secondary'}>
                          {event.severity}
                        </Badge>
                        {event.resolved && (
                          <Badge variant="outline">Resolved</Badge>
                        )}
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        {event.user_id && <span>User ID: {event.user_id} • </span>}
                        {event.ip_address && <span>IP: {event.ip_address} • </span>}
                        <span>{new Date(event.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Security Incidents</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Incident
            </Button>
          </div>
          
          <div className="grid gap-4">
            {incidents?.map((incident: any) => (
              <Card key={incident.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base">{incident.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {incident.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={incident.severity === 'critical' ? 'destructive' : 
                             incident.severity === 'high' ? 'default' : 'secondary'}>
                        {incident.severity}
                      </Badge>
                      <Badge variant={incident.status === 'open' ? 'destructive' : 'outline'}>
                        {incident.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>Created: {new Date(incident.created_at).toLocaleDateString()}</span>
                    {incident.resolved_at && (
                      <span>Resolved: {new Date(incident.resolved_at).toLocaleDateString()}</span>
                    )}
                    <Button variant="outline" size="sm">
                      Manage
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="threats" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Threat Detection</h3>
            <Button>
              <Activity className="h-4 w-4 mr-2" />
              Real-time Monitor
            </Button>
          </div>
          
          <div className="grid gap-4">
            {threats?.map((threat: any) => (
              <Card key={threat.id}>
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{threat.threat_type}</h4>
                        <Badge variant={threat.confidence_score > 80 ? 'destructive' : 
                               threat.confidence_score > 60 ? 'default' : 'secondary'}>
                          {threat.confidence_score}% confidence
                        </Badge>
                        <Badge variant={threat.status === 'detected' ? 'destructive' : 'outline'}>
                          {threat.status}
                        </Badge>
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        Detected: {new Date(threat.created_at).toLocaleString()}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Investigate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Audit Logs</h3>
            <Button>
              <Eye className="h-4 w-4 mr-2" />
              Export Logs
            </Button>
          </div>
          
          <div className="grid gap-3">
            {auditLogs?.slice(0, 15).map((log: any) => (
              <Card key={log.id}>
                <CardContent className="pt-3 pb-3">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{log.action}</span>
                        <Badge variant="outline" className="text-xs">
                          {log.resource_type}
                        </Badge>
                        <Badge variant={log.severity === 'high' ? 'destructive' : 
                               log.severity === 'medium' ? 'default' : 'secondary'} 
                               className="text-xs">
                          {log.severity}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {log.user_id && <span>User: {log.user_id} • </span>}
                        {log.ip_address && <span>IP: {log.ip_address} • </span>}
                        <span>{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scan" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Scan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">Run Comprehensive Security Scan</h3>
                  <p className="text-sm text-muted-foreground">
                    Scan for vulnerabilities, misconfigurations, and security issues
                  </p>
                </div>
                <Button>
                  <Play className="h-4 w-4 mr-2" />
                  Run Scan
                </Button>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Last Scan Results</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>Database Security:</span>
                    <Badge variant="secondary">Secure</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Authentication:</span>
                    <Badge variant="secondary">Secure</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>API Security:</span>
                    <Badge variant="default">Warning</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Network Security:</span>
                    <Badge variant="secondary">Secure</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}