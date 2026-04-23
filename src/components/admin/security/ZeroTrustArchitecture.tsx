import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Users, Smartphone, Globe, Lock, Eye, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';

interface TrustScore {
  overall: number;
  identity: number;
  device: number;
  network: number;
  application: number;
}

interface IdentityVerification {
  id: string;
  user: string;
  method: string;
  status: 'verified' | 'pending' | 'failed';
  timestamp: string;
  riskScore: number;
  location: string;
}

interface DeviceTrust {
  id: string;
  name: string;
  type: string;
  owner: string;
  trustScore: number;
  compliance: boolean;
  lastSeen: string;
  riskFactors: string[];
}

interface NetworkSegment {
  id: string;
  name: string;
  type: string;
  users: number;
  devices: number;
  riskLevel: 'low' | 'medium' | 'high';
  policies: number;
}

interface ContinuousAuth {
  id: string;
  user: string;
  session: string;
  startTime: string;
  riskScore: number;
  verifications: number;
  status: 'active' | 'suspended' | 'terminated';
}

const ZeroTrustArchitecture: React.FC = () => {
  const [trustScore, setTrustScore] = useState<TrustScore>({
    overall: 87,
    identity: 92,
    device: 85,
    network: 89,
    application: 83
  });
  
  const [identityVerifications, setIdentityVerifications] = useState<IdentityVerification[]>([]);
  const [deviceTrust, setDeviceTrust] = useState<DeviceTrust[]>([]);
  const [networkSegments, setNetworkSegments] = useState<NetworkSegment[]>([]);
  const [continuousAuth, setContinuousAuth] = useState<ContinuousAuth[]>([]);

  useEffect(() => {
    // Mock data
    setIdentityVerifications([
      {
        id: '1',
        user: 'john.doe@company.com',
        method: 'MFA + Biometric',
        status: 'verified',
        timestamp: '2024-01-15T10:30:00Z',
        riskScore: 15,
        location: 'New York, US'
      },
      {
        id: '2',
        user: 'jane.smith@company.com',
        method: 'Password + SMS',
        status: 'pending',
        timestamp: '2024-01-15T10:25:00Z',
        riskScore: 45,
        location: 'Unknown'
      },
      {
        id: '3',
        user: 'admin@company.com',
        method: 'Hardware Token',
        status: 'verified',
        timestamp: '2024-01-15T10:20:00Z',
        riskScore: 8,
        location: 'Office HQ'
      }
    ]);

    setDeviceTrust([
      {
        id: '1',
        name: 'John\'s MacBook Pro',
        type: 'Laptop',
        owner: 'john.doe@company.com',
        trustScore: 95,
        compliance: true,
        lastSeen: '2024-01-15T10:30:00Z',
        riskFactors: []
      },
      {
        id: '2',
        name: 'Jane\'s iPhone',
        type: 'Mobile',
        owner: 'jane.smith@company.com',
        trustScore: 78,
        compliance: false,
        lastSeen: '2024-01-15T09:15:00Z',
        riskFactors: ['outdated_os', 'jailbroken']
      },
      {
        id: '3',
        name: 'Server-001',
        type: 'Server',
        owner: 'system',
        trustScore: 92,
        compliance: true,
        lastSeen: '2024-01-15T10:35:00Z',
        riskFactors: ['pending_updates']
      }
    ]);

    setNetworkSegments([
      {
        id: '1',
        name: 'Executive Network',
        type: 'High Security',
        users: 12,
        devices: 24,
        riskLevel: 'low',
        policies: 15
      },
      {
        id: '2',
        name: 'Employee Network',
        type: 'Standard',
        users: 245,
        devices: 387,
        riskLevel: 'medium',
        policies: 8
      },
      {
        id: '3',
        name: 'Guest Network',
        type: 'Restricted',
        users: 56,
        devices: 67,
        riskLevel: 'high',
        policies: 12
      },
      {
        id: '4',
        name: 'IoT Network',
        type: 'Isolated',
        users: 0,
        devices: 134,
        riskLevel: 'medium',
        policies: 6
      }
    ]);

    setContinuousAuth([
      {
        id: '1',
        user: 'john.doe@company.com',
        session: 'sess_abc123',
        startTime: '2024-01-15T08:00:00Z',
        riskScore: 12,
        verifications: 5,
        status: 'active'
      },
      {
        id: '2',
        user: 'jane.smith@company.com',
        session: 'sess_def456',
        startTime: '2024-01-15T09:30:00Z',
        riskScore: 67,
        verifications: 2,
        status: 'suspended'
      }
    ]);
  }, []);

  const getTrustScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-destructive';
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Eye className="h-4 w-4 text-yellow-500" />;
      case 'failed':
      case 'suspended':
      case 'terminated':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Zero Trust Architecture</h2>
          <p className="text-muted-foreground">Never trust, always verify - comprehensive security monitoring</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <Shield className="h-4 w-4 mr-2" />
            Configure Policies
          </Button>
          <Button variant="outline">
            <TrendingUp className="h-4 w-4 mr-2" />
            Trust Analytics
          </Button>
        </div>
      </div>

      {/* Trust Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium">Overall Trust</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-3xl font-bold ${getTrustScoreColor(trustScore.overall)}`}>
              {trustScore.overall}
            </div>
            <Progress value={trustScore.overall} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium">Identity</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-2xl font-bold ${getTrustScoreColor(trustScore.identity)}`}>
              {trustScore.identity}
            </div>
            <Progress value={trustScore.identity} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium">Device</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-2xl font-bold ${getTrustScoreColor(trustScore.device)}`}>
              {trustScore.device}
            </div>
            <Progress value={trustScore.device} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium">Network</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-2xl font-bold ${getTrustScoreColor(trustScore.network)}`}>
              {trustScore.network}
            </div>
            <Progress value={trustScore.network} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-sm font-medium">Application</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-2xl font-bold ${getTrustScoreColor(trustScore.application)}`}>
              {trustScore.application}
            </div>
            <Progress value={trustScore.application} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="identity" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="identity">Identity Verification</TabsTrigger>
          <TabsTrigger value="devices">Device Trust</TabsTrigger>
          <TabsTrigger value="network">Network Segmentation</TabsTrigger>
          <TabsTrigger value="continuous">Continuous Auth</TabsTrigger>
          <TabsTrigger value="policies">Trust Policies</TabsTrigger>
        </TabsList>

        <TabsContent value="identity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Identity Verification Status
              </CardTitle>
              <CardDescription>Real-time identity verification and risk assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {identityVerifications.map((verification) => (
                  <div key={verification.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(verification.status)}
                      <div>
                        <p className="font-medium">{verification.user}</p>
                        <p className="text-sm text-muted-foreground">{verification.method}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={verification.status === 'verified' ? 'default' : verification.status === 'pending' ? 'secondary' : 'destructive'}>
                          {verification.status}
                        </Badge>
                        <Badge variant={verification.riskScore <= 20 ? 'default' : verification.riskScore <= 50 ? 'secondary' : 'destructive'}>
                          Risk: {verification.riskScore}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{verification.location}</p>
                      <p className="text-xs text-muted-foreground">{new Date(verification.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Device Trust Monitoring
              </CardTitle>
              <CardDescription>Device compliance and trust scoring</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deviceTrust.map((device) => (
                  <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Smartphone className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{device.name}</p>
                        <p className="text-sm text-muted-foreground">{device.type} • {device.owner}</p>
                        {device.riskFactors.length > 0 && (
                          <p className="text-xs text-destructive">Risk factors: {device.riskFactors.join(', ')}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={device.compliance ? 'default' : 'destructive'}>
                          {device.compliance ? 'Compliant' : 'Non-compliant'}
                        </Badge>
                        <div className={`font-semibold ${getTrustScoreColor(device.trustScore)}`}>
                          {device.trustScore}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">Last seen: {new Date(device.lastSeen).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="network" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Network Segmentation
              </CardTitle>
              <CardDescription>Network segments and access control</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {networkSegments.map((segment) => (
                  <Card key={segment.id}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center justify-between">
                        {segment.name}
                        <Badge variant={getRiskColor(segment.riskLevel) as any}>
                          {segment.riskLevel} risk
                        </Badge>
                      </CardTitle>
                      <CardDescription>{segment.type}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Users:</span>
                          <span className="font-medium">{segment.users}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Devices:</span>
                          <span className="font-medium">{segment.devices}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Policies:</span>
                          <span className="font-medium">{segment.policies}</span>
                        </div>
                        <Button size="sm" variant="outline" className="w-full mt-3">
                          Manage Segment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="continuous" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Continuous Authentication
              </CardTitle>
              <CardDescription>Real-time session monitoring and re-authentication</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {continuousAuth.map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(session.status)}
                      <div>
                        <p className="font-medium">{session.user}</p>
                        <p className="text-sm text-muted-foreground">Session: {session.session}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={session.status === 'active' ? 'default' : session.status === 'suspended' ? 'secondary' : 'destructive'}>
                          {session.status}
                        </Badge>
                        <Badge variant={session.riskScore <= 20 ? 'default' : session.riskScore <= 50 ? 'secondary' : 'destructive'}>
                          Risk: {session.riskScore}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{session.verifications} verifications</p>
                      <p className="text-xs text-muted-foreground">Started: {new Date(session.startTime).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Trust Policy Configuration</CardTitle>
                <CardDescription>Configure zero trust policies and thresholds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Minimum Trust Score</label>
                  <Select defaultValue="70">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">60 - Low Security</SelectItem>
                      <SelectItem value="70">70 - Medium Security</SelectItem>
                      <SelectItem value="80">80 - High Security</SelectItem>
                      <SelectItem value="90">90 - Maximum Security</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Re-authentication Interval</label>
                  <Select defaultValue="4">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 hour</SelectItem>
                      <SelectItem value="4">4 hours</SelectItem>
                      <SelectItem value="8">8 hours</SelectItem>
                      <SelectItem value="24">24 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Risk Response Actions</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Force MFA on high risk</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Block access on critical risk</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" />
                      <span className="text-sm">Auto-quarantine devices</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Policy Enforcement Stats</CardTitle>
                <CardDescription>Real-time policy enforcement metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Blocked Access Attempts</span>
                    <span className="font-semibold text-destructive">247</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Forced Re-authentications</span>
                    <span className="font-semibold text-yellow-500">89</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Device Quarantines</span>
                    <span className="font-semibold text-blue-500">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Policy Violations</span>
                    <span className="font-semibold text-destructive">34</span>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Compliance Rate</span>
                      <span className="font-bold text-green-500">96.8%</span>
                    </div>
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

export default ZeroTrustArchitecture;