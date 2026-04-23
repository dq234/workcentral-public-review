import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  UserX, 
  Camera,
  Lock,
  Unlock,
  Clock,
  MapPin,
  Phone,
  AlertCircle,
  FileText,
  Activity,
  Users
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';

interface SecurityIncident {
  id: string;
  type: 'access_denied' | 'badge_mismatch' | 'unauthorized_area' | 'emergency_alert' | 'visitor_concern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  visitor_id?: string;
  location: string;
  description: string;
  reported_by: string;
  status: 'open' | 'investigating' | 'resolved' | 'escalated';
  created_at: string;
  resolved_at?: string;
}

const SecurityCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('monitoring');
  const { getSecurityAlerts, getActiveVisitors } = useReceptionData();
  
  const securityAlerts = getSecurityAlerts();
  const activeVisitors = getActiveVisitors();

  // Mock security incidents for demonstration
  const securityIncidents: SecurityIncident[] = [
    {
      id: '1',
      type: 'badge_mismatch',
      severity: 'medium',
      visitor_id: 'visitor-123',
      location: 'Reception Lobby',
      description: 'Visitor badge photo does not match presented ID',
      reported_by: 'Security System',
      status: 'investigating',
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      type: 'unauthorized_area',
      severity: 'high',
      location: 'Executive Floor - 15th',
      description: 'Visitor attempted access to restricted area without proper clearance',
      reported_by: 'Access Control System',
      status: 'escalated',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'investigating': return 'text-blue-600 bg-blue-100';
      case 'escalated': return 'text-red-600 bg-red-100';
      case 'open': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getIncidentIcon = (type: string) => {
    switch (type) {
      case 'access_denied': return <Lock className="h-4 w-4" />;
      case 'badge_mismatch': return <UserX className="h-4 w-4" />;
      case 'unauthorized_area': return <AlertTriangle className="h-4 w-4" />;
      case 'emergency_alert': return <AlertCircle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Shield className="h-6 w-6 mr-2" />
            Security Center
          </h2>
          <p className="text-muted-foreground">Monitor visitor security and access control</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Security Report
          </Button>
          <Button size="sm">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Emergency Protocol
          </Button>
        </div>
      </div>

      {/* Security Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Security Status</p>
                <p className="text-lg font-bold text-green-600">SECURE</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Alerts</p>
                <p className="text-lg font-bold text-orange-600">{securityIncidents.filter(i => i.status !== 'resolved').length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Monitored Areas</p>
                <p className="text-lg font-bold">12</p>
              </div>
              <Eye className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Access Points</p>
                <p className="text-lg font-bold text-green-600">8/8 Online</p>
              </div>
              <Lock className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
          <TabsTrigger value="incidents">Security Incidents</TabsTrigger>
          <TabsTrigger value="access">Access Control</TabsTrigger>
          <TabsTrigger value="reports">Security Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Live Camera Feeds */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Camera className="h-5 w-5 mr-2" />
                  Live Camera Feeds
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {['Main Entrance', 'Reception Area', 'Elevator Bank', 'Executive Floor'].map((location) => (
                    <div key={location} className="relative">
                      <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
                        <div className="text-center text-white">
                          <Camera className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">{location}</p>
                          <div className="flex items-center justify-center mt-1">
                            <div className="w-2 h-2 bg-green-400 rounded-full mr-1" />
                            <span className="text-xs">LIVE</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Real-time Visitor Tracking */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Visitor Location Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeVisitors.slice(0, 5).map((visitor) => (
                    <div key={visitor.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={visitor.photo_url} />
                          <AvatarFallback>
                            {visitor.first_name.charAt(0)}{visitor.last_name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{visitor.first_name} {visitor.last_name}</p>
                          <p className="text-xs text-muted-foreground">{visitor.company}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">Reception Area</p>
                        <p className="text-xs text-muted-foreground">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {Math.floor((Date.now() - new Date(visitor.check_in_time || '').getTime()) / (1000 * 60))}m ago
                        </p>
                      </div>
                    </div>
                  ))}
                  {activeVisitors.length === 0 && (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-muted-foreground">No active visitors to track</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Access Control Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-5 w-5 mr-2" />
                Access Control Systems
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: 'Main Entrance', status: 'online', secured: true },
                  { name: 'Employee Entrance', status: 'online', secured: true },
                  { name: 'Emergency Exit', status: 'online', secured: true },
                  { name: 'Parking Garage', status: 'maintenance', secured: false },
                  { name: 'Executive Floor', status: 'online', secured: true },
                  { name: 'Server Room', status: 'online', secured: true },
                  { name: 'Conference Wing', status: 'online', secured: false },
                  { name: 'Rooftop Access', status: 'offline', secured: true },
                ].map((door) => (
                  <div key={door.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-2">
                      {door.secured ? (
                        <Lock className="h-4 w-4 text-green-600" />
                      ) : (
                        <Unlock className="h-4 w-4 text-orange-600" />
                      )}
                      <div>
                        <p className="font-medium text-sm">{door.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{door.status}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={door.status === 'online' ? 'default' : 'secondary'}
                      className={
                        door.status === 'online' ? 'bg-green-100 text-green-800' :
                        door.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    >
                      {door.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Incidents</CardTitle>
              <CardDescription>Recent security events and investigations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {securityIncidents.length === 0 ? (
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">No security incidents reported</p>
                  </div>
                ) : (
                  securityIncidents.map((incident) => (
                    <div key={incident.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg ${getSeverityColor(incident.severity)} text-white`}>
                            {getIncidentIcon(incident.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium">{incident.type.replace('_', ' ').toUpperCase()}</h4>
                              <Badge className={getSeverityColor(incident.severity) + ' text-white'}>
                                {incident.severity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{incident.description}</p>
                            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                              <span>
                                <MapPin className="h-3 w-3 inline mr-1" />
                                {incident.location}
                              </span>
                              <span>
                                <Clock className="h-3 w-3 inline mr-1" />
                                {new Date(incident.created_at).toLocaleString()}
                              </span>
                              <span>Reported by: {incident.reported_by}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(incident.status)}>
                            {incident.status.replace('_', ' ')}
                          </Badge>
                          <Button size="sm" variant="outline">
                            Investigate
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Access Permissions</CardTitle>
                <CardDescription>Configure visitor access levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { area: 'Reception & Lobby', level: 'Public', visitors: activeVisitors.length },
                    { area: 'Office Floors 1-10', level: 'Escorted', visitors: Math.floor(activeVisitors.length * 0.8) },
                    { area: 'Executive Floor 15', level: 'Restricted', visitors: 0 },
                    { area: 'Server Room', level: 'Prohibited', visitors: 0 },
                  ].map((area) => (
                    <div key={area.area} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{area.area}</p>
                        <p className="text-sm text-muted-foreground">{area.level} Access</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{area.visitors} visitors</p>
                        <Button size="sm" variant="ghost">Configure</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Emergency Protocols</CardTitle>
                <CardDescription>Security response procedures</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Emergency lockdown can be activated in case of security threat. All access points will be secured.
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start">
                      <Phone className="h-4 w-4 mr-2" />
                      Contact Security Team
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Initiate Lockdown Protocol
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Activity className="h-4 w-4 mr-2" />
                      Emergency Evacuation
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Reporting</CardTitle>
              <CardDescription>Generate comprehensive security reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="h-24 flex-col">
                  <FileText className="h-6 w-6 mb-2" />
                  <span>Daily Security Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <Activity className="h-6 w-6 mb-2" />
                  <span>Incident Analysis</span>
                </Button>
                <Button variant="outline" className="h-24 flex-col">
                  <Shield className="h-6 w-6 mb-2" />
                  <span>Compliance Audit</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityCenter;