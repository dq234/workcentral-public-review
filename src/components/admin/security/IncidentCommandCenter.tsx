import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { AlertTriangle, Clock, Users, MessageSquare, FileText, Phone, Mail, Shield, Target, Activity, CheckCircle, XCircle } from 'lucide-react';

interface SecurityIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'new' | 'investigating' | 'containment' | 'eradication' | 'recovery' | 'resolved' | 'closed';
  category: string;
  assignee: string;
  reporter: string;
  created: string;
  updated: string;
  timeline: IncidentEvent[];
  affectedSystems: string[];
  estimatedImpact: string;
}

interface IncidentEvent {
  id: string;
  timestamp: string;
  type: 'detection' | 'escalation' | 'communication' | 'action' | 'resolution';
  description: string;
  user: string;
  details?: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  status: 'available' | 'busy' | 'responding' | 'offline';
  contact: {
    email: string;
    phone: string;
    slack?: string;
  };
  expertise: string[];
}

interface CommunicationChannel {
  id: string;
  name: string;
  type: 'slack' | 'email' | 'sms' | 'phone' | 'teams';
  status: 'active' | 'inactive';
  participants: number;
  lastMessage?: string;
}

const IncidentCommandCenter: React.FC = () => {
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<string>('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [communications, setCommunications] = useState<CommunicationChannel[]>([]);
  const [escalationMatrix, setEscalationMatrix] = useState<any[]>([]);

  useEffect(() => {
    // Mock data
    setIncidents([
      {
        id: 'INC-2024-001',
        title: 'Suspected Data Exfiltration',
        description: 'Unusual data transfer patterns detected from production database',
        severity: 'critical',
        status: 'investigating',
        category: 'Data Breach',
        assignee: 'John Smith',
        reporter: 'Security Team',
        created: '2024-01-15T10:30:00Z',
        updated: '2024-01-15T11:45:00Z',
        affectedSystems: ['PROD-DB-01', 'FILE-SERVER-02'],
        estimatedImpact: 'High - Customer data potentially compromised',
        timeline: [
          {
            id: '1',
            timestamp: '2024-01-15T10:30:00Z',
            type: 'detection',
            description: 'Automated alert triggered by DLP system',
            user: 'System',
            details: 'Large file transfer detected at 10:28 AM'
          },
          {
            id: '2',
            timestamp: '2024-01-15T10:35:00Z',
            type: 'escalation',
            description: 'Incident escalated to security team',
            user: 'John Smith'
          },
          {
            id: '3',
            timestamp: '2024-01-15T11:00:00Z',
            type: 'action',
            description: 'Network segment isolated',
            user: 'Network Team'
          },
          {
            id: '4',
            timestamp: '2024-01-15T11:30:00Z',
            type: 'communication',
            description: 'Executive team notified',
            user: 'CISO Office'
          }
        ]
      },
      {
        id: 'INC-2024-002',
        title: 'Malware Detection - Employee Workstation',
        description: 'Trojan detected on employee workstation in accounting department',
        severity: 'high',
        status: 'containment',
        category: 'Malware',
        assignee: 'Sarah Johnson',
        reporter: 'EDR System',
        created: '2024-01-15T09:15:00Z',
        updated: '2024-01-15T11:30:00Z',
        affectedSystems: ['WS-ACC-045'],
        estimatedImpact: 'Medium - Single workstation affected',
        timeline: [
          {
            id: '1',
            timestamp: '2024-01-15T09:15:00Z',
            type: 'detection',
            description: 'EDR detected suspicious process execution',
            user: 'System'
          },
          {
            id: '2',
            timestamp: '2024-01-15T09:20:00Z',
            type: 'action',
            description: 'Workstation isolated from network',
            user: 'Sarah Johnson'
          }
        ]
      }
    ]);

    setTeamMembers([
      {
        id: '1',
        name: 'John Smith',
        role: 'Security Analyst',
        status: 'responding',
        contact: {
          email: 'john.smith@company.com',
          phone: '+1-555-0101',
          slack: '@john.smith'
        },
        expertise: ['Incident Response', 'Forensics', 'Malware Analysis']
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        role: 'Network Security Engineer',
        status: 'available',
        contact: {
          email: 'sarah.johnson@company.com',
          phone: '+1-555-0102',
          slack: '@sarah.johnson'
        },
        expertise: ['Network Security', 'Firewall Management', 'IDS/IPS']
      },
      {
        id: '3',
        name: 'Mike Davis',
        role: 'CISO',
        status: 'busy',
        contact: {
          email: 'mike.davis@company.com',
          phone: '+1-555-0103'
        },
        expertise: ['Strategic Planning', 'Risk Management', 'Executive Communication']
      },
      {
        id: '4',
        name: 'Emily Chen',
        role: 'Digital Forensics Specialist',
        status: 'available',
        contact: {
          email: 'emily.chen@company.com',
          phone: '+1-555-0104',
          slack: '@emily.chen'
        },
        expertise: ['Digital Forensics', 'Evidence Collection', 'Incident Analysis']
      }
    ]);

    setCommunications([
      {
        id: '1',
        name: 'Incident Response War Room',
        type: 'slack',
        status: 'active',
        participants: 8,
        lastMessage: 'Network isolation completed - awaiting forensics'
      },
      {
        id: '2',
        name: 'Executive Alert Channel',
        type: 'email',
        status: 'active',
        participants: 5,
        lastMessage: 'Critical incident notification sent'
      },
      {
        id: '3',
        name: 'Emergency Response Team',
        type: 'phone',
        status: 'active',
        participants: 3
      }
    ]);

    setEscalationMatrix([
      {
        severity: 'critical',
        timeframe: 'Immediate',
        contacts: ['CISO', 'CTO', 'CEO'],
        channels: ['Phone', 'SMS', 'Email']
      },
      {
        severity: 'high',
        timeframe: '15 minutes',
        contacts: ['Security Team Lead', 'IT Manager'],
        channels: ['Slack', 'Email']
      },
      {
        severity: 'medium',
        timeframe: '1 hour',
        contacts: ['Security Analyst', 'System Admin'],
        channels: ['Email', 'Ticket System']
      }
    ]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'default';
      case 'investigating': return 'secondary';
      case 'containment': return 'default';
      case 'eradication': return 'default';
      case 'recovery': return 'default';
      case 'resolved': return 'default';
      case 'closed': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'responding': return <Activity className="h-4 w-4 text-blue-500" />;
      case 'busy': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'offline': return <XCircle className="h-4 w-4 text-gray-500" />;
      default: return null;
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'detection': return <Target className="h-4 w-4 text-yellow-500" />;
      case 'escalation': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'communication': return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'action': return <Shield className="h-4 w-4 text-green-500" />;
      case 'resolution': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const activeIncidents = incidents.filter(i => !['resolved', 'closed'].includes(i.status));
  const criticalIncidents = incidents.filter(i => i.severity === 'critical');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Incident Command Center</h2>
          <p className="text-muted-foreground">Unified incident management and response coordination</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <AlertTriangle className="h-4 w-4 mr-2" />
            Declare Incident
          </Button>
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Post-Incident Report
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Incidents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeIncidents.length}</div>
            <p className="text-xs text-muted-foreground">{criticalIncidents.length} critical</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Team</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamMembers.filter(m => m.status === 'available').length}</div>
            <p className="text-xs text-muted-foreground">Available responders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8m</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Communication Channels</CardTitle>
            <MessageSquare className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{communications.filter(c => c.status === 'active').length}</div>
            <p className="text-xs text-muted-foreground">Active channels</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="incidents" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="incidents">Active Incidents</TabsTrigger>
          <TabsTrigger value="team">Response Team</TabsTrigger>
          <TabsTrigger value="communications">Communications</TabsTrigger>
          <TabsTrigger value="escalation">Escalation Matrix</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="incidents" className="space-y-4">
          <div className="space-y-4">
            {incidents.map((incident) => (
              <Card key={incident.id} className={incident.severity === 'critical' ? 'border-destructive' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{incident.title}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={getSeverityColor(incident.severity) as any}>
                        {incident.severity.toUpperCase()}
                      </Badge>
                      <Badge variant={getStatusColor(incident.status) as any}>
                        {incident.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>{incident.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2 text-sm">
                      <p><strong>ID:</strong> {incident.id}</p>
                      <p><strong>Assignee:</strong> {incident.assignee}</p>
                      <p><strong>Category:</strong> {incident.category}</p>
                      <p><strong>Affected Systems:</strong> {incident.affectedSystems.join(', ')}</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p><strong>Created:</strong> {new Date(incident.created).toLocaleString()}</p>
                      <p><strong>Updated:</strong> {new Date(incident.updated).toLocaleString()}</p>
                      <p><strong>Impact:</strong> {incident.estimatedImpact}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold">Recent Timeline Events</h4>
                    <div className="space-y-2">
                      {incident.timeline.slice(-3).map((event) => (
                        <div key={event.id} className="flex items-start gap-3 p-2 border rounded-lg">
                          {getEventIcon(event.type)}
                          <div className="flex-1">
                            <p className="text-sm font-medium">{event.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {event.user} • {new Date(event.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button size="sm">Update Status</Button>
                    <Button size="sm" variant="outline">Add Timeline Entry</Button>
                    <Button size="sm" variant="outline">Escalate</Button>
                    <Button size="sm" variant="outline">View Full Details</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamMembers.map((member) => (
              <Card key={member.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{member.name}</span>
                    {getStatusIcon(member.status)}
                  </CardTitle>
                  <CardDescription>{member.role}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Status:</span>
                      <Badge variant={member.status === 'available' ? 'default' : 'secondary'}>
                        {member.status}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-sm"><strong>Contact:</strong></p>
                      <div className="flex items-center gap-2 text-xs">
                        <Mail className="h-3 w-3" />
                        <span>{member.contact.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <Phone className="h-3 w-3" />
                        <span>{member.contact.phone}</span>
                      </div>
                      {member.contact.slack && (
                        <div className="flex items-center gap-2 text-xs">
                          <MessageSquare className="h-3 w-3" />
                          <span>{member.contact.slack}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-1">Expertise:</p>
                      <div className="flex flex-wrap gap-1">
                        {member.expertise.map((skill) => (
                          <Badge key={skill} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Contact</Button>
                      <Button size="sm" variant="outline">Assign</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="communications" className="space-y-4">
          <div className="space-y-4">
            {communications.map((channel) => (
              <Card key={channel.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-semibold">{channel.name}</h4>
                        <p className="text-sm text-muted-foreground">{channel.type} • {channel.participants} participants</p>
                        {channel.lastMessage && (
                          <p className="text-xs text-muted-foreground">Last: {channel.lastMessage}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={channel.status === 'active' ? 'default' : 'secondary'}>
                        {channel.status}
                      </Badge>
                      <Button size="sm" variant="outline">Join</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Send Emergency Communication</CardTitle>
              <CardDescription>Broadcast urgent messages to response teams</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select audience" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Response Team</SelectItem>
                  <SelectItem value="critical">Critical Response Only</SelectItem>
                  <SelectItem value="management">Management Team</SelectItem>
                  <SelectItem value="technical">Technical Team</SelectItem>
                </SelectContent>
              </Select>
              <Textarea placeholder="Emergency message..." />
              <div className="flex gap-2">
                <Button>Send Alert</Button>
                <Button variant="outline">Schedule</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escalation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Escalation Matrix</CardTitle>
              <CardDescription>Automated escalation rules based on incident severity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {escalationMatrix.map((rule, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant={getSeverityColor(rule.severity) as any}>
                        {rule.severity.toUpperCase()}
                      </Badge>
                      <span className="text-sm font-medium">Escalate within {rule.timeframe}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium mb-1">Contacts:</p>
                        <p>{rule.contacts.join(', ')}</p>
                      </div>
                      <div>
                        <p className="font-medium mb-1">Channels:</p>
                        <p>{rule.channels.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Response Metrics</CardTitle>
                <CardDescription>Key performance indicators for incident response</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Mean Time to Detection (MTTD)</span>
                    <span className="font-semibold">4.2 minutes</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Mean Time to Response (MTTR)</span>
                    <span className="font-semibold">8.1 minutes</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Mean Time to Resolution</span>
                    <span className="font-semibold">2.3 hours</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Incident Volume (30 days)</span>
                    <span className="font-semibold">47 incidents</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">False Positive Rate</span>
                    <span className="font-semibold">12%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Team Performance</CardTitle>
                <CardDescription>Response team effectiveness metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>John Smith</span>
                      <span>15 incidents</span>
                    </div>
                    <Progress value={75} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Sarah Johnson</span>
                      <span>12 incidents</span>
                    </div>
                    <Progress value={60} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Emily Chen</span>
                      <span>8 incidents</span>
                    </div>
                    <Progress value={40} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Mike Davis</span>
                      <span>5 incidents</span>
                    </div>
                    <Progress value={25} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IncidentCommandCenter;