import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Settings, Shield, AlertTriangle, CheckCircle, TrendingDown, TrendingUp, FileText, Lock, Eye, Database } from 'lucide-react';

interface SecurityBaseline {
  id: string;
  name: string;
  category: string;
  compliance: number;
  violations: number;
  lastCheck: string;
  status: 'compliant' | 'drift' | 'violation';
}

interface PolicyViolation {
  id: string;
  policy: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affected: string[];
  detected: string;
  status: 'open' | 'acknowledged' | 'resolved';
}

interface ConfigurationItem {
  id: string;
  name: string;
  category: string;
  value: string | boolean | number;
  baseline: string | boolean | number;
  status: 'compliant' | 'drift' | 'violation';
  risk: 'low' | 'medium' | 'high' | 'critical';
  lastModified: string;
}

interface VulnerabilityReport {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  cvss: number;
  affected: string[];
  description: string;
  remediation: string;
  status: 'open' | 'patching' | 'resolved' | 'accepted';
  discovered: string;
}

const SecurityConfigManagement: React.FC = () => {
  const [baselines, setBaselines] = useState<SecurityBaseline[]>([]);
  const [violations, setViolations] = useState<PolicyViolation[]>([]);
  const [configurations, setConfigurations] = useState<ConfigurationItem[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityReport[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    // Mock data
    setBaselines([
      {
        id: '1',
        name: 'CIS Controls v8',
        category: 'Security Standards',
        compliance: 87,
        violations: 8,
        lastCheck: '2024-01-15T10:30:00Z',
        status: 'drift'
      },
      {
        id: '2',
        name: 'NIST Cybersecurity Framework',
        category: 'Compliance',
        compliance: 94,
        violations: 3,
        lastCheck: '2024-01-15T09:45:00Z',
        status: 'compliant'
      },
      {
        id: '3',
        name: 'ISO 27001 Controls',
        category: 'Information Security',
        compliance: 78,
        violations: 15,
        lastCheck: '2024-01-15T11:15:00Z',
        status: 'violation'
      },
      {
        id: '4',
        name: 'SOC 2 Type II',
        category: 'Audit Standards',
        compliance: 91,
        violations: 5,
        lastCheck: '2024-01-15T08:20:00Z',
        status: 'compliant'
      }
    ]);

    setViolations([
      {
        id: '1',
        policy: 'Password Complexity',
        severity: 'high',
        description: 'Weak password policy detected on domain controllers',
        affected: ['DC-01', 'DC-02'],
        detected: '2024-01-15T10:30:00Z',
        status: 'open'
      },
      {
        id: '2',
        policy: 'Firewall Configuration',
        severity: 'medium',
        description: 'Unnecessary ports open on production servers',
        affected: ['WEB-01', 'APP-02'],
        detected: '2024-01-15T09:15:00Z',
        status: 'acknowledged'
      },
      {
        id: '3',
        policy: 'Encryption Standards',
        severity: 'critical',
        description: 'Unencrypted data transmission detected',
        affected: ['DB-01'],
        detected: '2024-01-15T11:45:00Z',
        status: 'open'
      }
    ]);

    setConfigurations([
      {
        id: '1',
        name: 'SSH Configuration',
        category: 'Network Security',
        value: 'PasswordAuthentication yes',
        baseline: 'PasswordAuthentication no',
        status: 'violation',
        risk: 'high',
        lastModified: '2024-01-14T15:30:00Z'
      },
      {
        id: '2',
        name: 'Firewall Rules',
        category: 'Network Security',
        value: '22 open to 0.0.0.0/0',
        baseline: '22 restricted to admin IPs',
        status: 'drift',
        risk: 'medium',
        lastModified: '2024-01-13T12:45:00Z'
      },
      {
        id: '3',
        name: 'Database Encryption',
        category: 'Data Protection',
        value: true,
        baseline: true,
        status: 'compliant',
        risk: 'low',
        lastModified: '2024-01-10T09:20:00Z'
      }
    ]);

    setVulnerabilities([
      {
        id: '1',
        title: 'Apache HTTP Server 2.4.41 - Multiple Vulnerabilities',
        severity: 'high',
        cvss: 7.5,
        affected: ['WEB-01', 'WEB-02'],
        description: 'Multiple security vulnerabilities in Apache HTTP Server',
        remediation: 'Upgrade to Apache 2.4.54 or later',
        status: 'open',
        discovered: '2024-01-15T08:30:00Z'
      },
      {
        id: '2',
        title: 'OpenSSL 1.1.1 - Information Disclosure',
        severity: 'medium',
        cvss: 5.3,
        affected: ['ALL-SYSTEMS'],
        description: 'Information disclosure vulnerability in OpenSSL',
        remediation: 'Update OpenSSL to version 1.1.1t',
        status: 'patching',
        discovered: '2024-01-14T16:20:00Z'
      },
      {
        id: '3',
        title: 'Windows Server 2019 - Privilege Escalation',
        severity: 'critical',
        cvss: 9.8,
        affected: ['WIN-SRV-01', 'WIN-SRV-02'],
        description: 'Critical privilege escalation vulnerability',
        remediation: 'Install KB5022842 security update',
        status: 'open',
        discovered: '2024-01-15T12:10:00Z'
      }
    ]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'resolved':
        return 'default';
      case 'drift':
      case 'acknowledged':
      case 'patching':
        return 'secondary';
      case 'violation':
      case 'open':
        return 'destructive';
      case 'accepted':
        return 'outline';
      default:
        return 'outline';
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
      case 'compliant':
      case 'resolved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'drift':
      case 'acknowledged':
        return <TrendingDown className="h-4 w-4 text-yellow-500" />;
      case 'violation':
      case 'open':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const overallCompliance = Math.round(baselines.reduce((acc, b) => acc + b.compliance, 0) / baselines.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Configuration Management</h2>
          <p className="text-muted-foreground">Policy management, baseline monitoring, and vulnerability assessment</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Configure Baselines
          </Button>
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallCompliance}%</div>
            <Progress value={overallCompliance} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Policy Violations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">31</div>
            <p className="text-xs text-muted-foreground">5 critical, 26 others</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Config Drift Items</CardTitle>
            <TrendingDown className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">47</div>
            <p className="text-xs text-muted-foreground">+8 from last scan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vulnerabilities</CardTitle>
            <Database className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">156</div>
            <p className="text-xs text-muted-foreground">12 critical, 89 high</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="baselines" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="baselines">Security Baselines</TabsTrigger>
          <TabsTrigger value="configurations">Configuration Drift</TabsTrigger>
          <TabsTrigger value="vulnerabilities">Vulnerability Management</TabsTrigger>
          <TabsTrigger value="policies">Policy Management</TabsTrigger>
        </TabsList>

        <TabsContent value="baselines" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {baselines.map((baseline) => (
              <Card key={baseline.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{baseline.name}</span>
                    {getStatusIcon(baseline.status)}
                  </CardTitle>
                  <CardDescription>{baseline.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Compliance</span>
                      <span className="font-semibold">{baseline.compliance}%</span>
                    </div>
                    <Progress value={baseline.compliance} />
                    <div className="flex justify-between text-sm">
                      <span>{baseline.violations} violations</span>
                      <span>Last check: {new Date(baseline.lastCheck).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <Badge variant={getStatusColor(baseline.status) as any}>
                        {baseline.status.toUpperCase()}
                      </Badge>
                      <Button size="sm" variant="outline">View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="configurations" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="network">Network Security</SelectItem>
                <SelectItem value="data">Data Protection</SelectItem>
                <SelectItem value="access">Access Control</SelectItem>
                <SelectItem value="system">System Security</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">Scan All Systems</Button>
            <Button variant="outline">Auto-Remediate</Button>
          </div>

          <div className="space-y-3">
            {configurations.map((config) => (
              <Card key={config.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(config.status)}
                        <h4 className="font-semibold">{config.name}</h4>
                        <Badge variant="outline">{config.category}</Badge>
                        <Badge variant={getSeverityColor(config.risk) as any}>
                          {config.risk} risk
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><strong>Current:</strong> {String(config.value)}</p>
                        <p><strong>Baseline:</strong> {String(config.baseline)}</p>
                        <p className="text-muted-foreground">
                          Last modified: {new Date(config.lastModified).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Remediate</Button>
                      <Button size="sm" variant="outline">Accept Risk</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="vulnerabilities" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Select defaultValue="all">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">Run Vulnerability Scan</Button>
            <Button variant="outline">Patch Management</Button>
          </div>

          <div className="space-y-4">
            {vulnerabilities.map((vuln) => (
              <Alert key={vuln.id} className={vuln.severity === 'critical' ? 'border-destructive' : ''}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="flex items-center justify-between">
                  <span>{vuln.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(vuln.severity) as any}>
                      {vuln.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="outline">CVSS {vuln.cvss}</Badge>
                    <Badge variant={getStatusColor(vuln.status) as any}>
                      {vuln.status.toUpperCase()}
                    </Badge>
                  </div>
                </AlertTitle>
                <AlertDescription>
                  <div className="mt-2 space-y-2">
                    <p><strong>Description:</strong> {vuln.description}</p>
                    <p><strong>Affected Systems:</strong> {vuln.affected.join(', ')}</p>
                    <p><strong>Remediation:</strong> {vuln.remediation}</p>
                    <p><strong>Discovered:</strong> {new Date(vuln.discovered).toLocaleString()}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline">Patch Now</Button>
                    <Button size="sm" variant="outline">Schedule Maintenance</Button>
                    <Button size="sm" variant="outline">Accept Risk</Button>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Policy Settings</CardTitle>
                <CardDescription>Configure security policies and enforcement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Password Policy Enforcement</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Automatic Remediation</label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Configuration Drift Alerts</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Vulnerability Auto-Patching</label>
                    <Switch />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Scan Frequency</label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Risk Tolerance</label>
                  <Select defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - Zero tolerance</SelectItem>
                      <SelectItem value="medium">Medium - Balanced</SelectItem>
                      <SelectItem value="high">High - Flexible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Policy Violations</CardTitle>
                <CardDescription>Recent policy violations requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {violations.map((violation) => (
                    <div key={violation.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getSeverityColor(violation.severity) as any}>
                            {violation.severity}
                          </Badge>
                          <span className="font-medium">{violation.policy}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{violation.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Affected: {violation.affected.join(', ')}
                        </p>
                      </div>
                      <Badge variant={getStatusColor(violation.status) as any}>
                        {violation.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityConfigManagement;