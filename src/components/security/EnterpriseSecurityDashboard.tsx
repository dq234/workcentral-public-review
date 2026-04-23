import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { 
  Shield, AlertTriangle, Eye, Lock, Users, Activity,
  CheckCircle, XCircle, Clock, Zap, Fingerprint, Key 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SecurityMetric {
  id: string;
  name: string;
  status: 'secure' | 'warning' | 'critical';
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  description: string;
}

interface SecurityEvent {
  id: string;
  type: 'authentication' | 'authorization' | 'data' | 'network' | 'compliance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: Date;
  status: 'active' | 'resolved' | 'investigating';
  affectedUsers: number;
}

interface ComplianceStandard {
  id: string;
  name: string;
  status: 'compliant' | 'partial' | 'non-compliant';
  score: number;
  requirements: Array<{
    name: string;
    status: 'passed' | 'failed' | 'pending';
    description: string;
  }>;
}

const EnterpriseSecurityDashboard: React.FC = () => {
  const [securityMetrics, setSecurityMetrics] = useState<SecurityMetric[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [complianceStandards, setComplianceStandards] = useState<ComplianceStandard[]>([]);
  const [realTimeMonitoring, setRealTimeMonitoring] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const generateSecurityMetrics = (): SecurityMetric[] => {
      return [
        {
          id: '1',
          name: 'Security Score',
          status: 'secure',
          value: 98.5,
          unit: '%',
          trend: 'up',
          description: 'Overall security posture based on all security controls'
        },
        {
          id: '2',
          name: 'Failed Login Attempts',
          status: 'warning',
          value: 23,
          unit: '',
          trend: 'up',
          description: 'Suspicious login attempts in the last 24 hours'
        },
        {
          id: '3',
          name: 'Active Threats Blocked',
          status: 'secure',
          value: 156,
          unit: '',
          trend: 'stable',
          description: 'Threats automatically blocked by security systems'
        },
        {
          id: '4',
          name: 'Data Encryption Coverage',
          status: 'secure',
          value: 100,
          unit: '%',
          trend: 'stable',
          description: 'Percentage of data encrypted at rest and in transit'
        },
        {
          id: '5',
          name: 'Compliance Score',
          status: 'secure',
          value: 96.2,
          unit: '%',
          trend: 'up',
          description: 'Compliance with security standards and regulations'
        },
        {
          id: '6',
          name: 'Vulnerability Score',
          status: 'secure',
          value: 2,
          unit: '',
          trend: 'down',
          description: 'Number of high-severity vulnerabilities detected'
        }
      ];
    };

    const generateSecurityEvents = (): SecurityEvent[] => {
      return [
        {
          id: '1',
          type: 'authentication',
          severity: 'high',
          title: 'Multiple Failed Login Attempts',
          description: 'User account admin@company.com has 15 failed login attempts from IP 192.168.1.100',
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
          status: 'investigating',
          affectedUsers: 1
        },
        {
          id: '2',
          type: 'data',
          severity: 'medium',
          title: 'Unusual Data Access Pattern',
          description: 'User accessed 500+ customer records in a short time period',
          timestamp: new Date(Date.now() - 1000 * 60 * 45),
          status: 'active',
          affectedUsers: 1
        },
        {
          id: '3',
          type: 'network',
          severity: 'low',
          title: 'New Device Login',
          description: 'User logged in from a new device location: San Francisco, CA',
          timestamp: new Date(Date.now() - 1000 * 60 * 120),
          status: 'resolved',
          affectedUsers: 1
        }
      ];
    };

    const generateComplianceStandards = (): ComplianceStandard[] => {
      return [
        {
          id: '1',
          name: 'SOC 2 Type II',
          status: 'compliant',
          score: 98,
          requirements: [
            { name: 'Security Controls', status: 'passed', description: 'All security controls properly implemented' },
            { name: 'Availability', status: 'passed', description: 'System availability meets requirements' },
            { name: 'Processing Integrity', status: 'passed', description: 'Data processing integrity verified' },
            { name: 'Confidentiality', status: 'passed', description: 'Confidentiality controls effective' },
            { name: 'Privacy', status: 'pending', description: 'Privacy assessment in progress' }
          ]
        },
        {
          id: '2',
          name: 'GDPR Compliance',
          status: 'compliant',
          score: 96,
          requirements: [
            { name: 'Data Protection', status: 'passed', description: 'Personal data protection measures active' },
            { name: 'Right to be Forgotten', status: 'passed', description: 'Data deletion procedures implemented' },
            { name: 'Data Portability', status: 'passed', description: 'Data export capabilities available' },
            { name: 'Consent Management', status: 'passed', description: 'User consent properly managed' }
          ]
        },
        {
          id: '3',
          name: 'ISO 27001',
          status: 'partial',
          score: 89,
          requirements: [
            { name: 'Information Security Management', status: 'passed', description: 'ISMS properly implemented' },
            { name: 'Risk Assessment', status: 'passed', description: 'Regular risk assessments conducted' },
            { name: 'Security Awareness', status: 'failed', description: 'Staff training needs improvement' },
            { name: 'Incident Management', status: 'passed', description: 'Incident response procedures active' }
          ]
        }
      ];
    };

    setSecurityMetrics(generateSecurityMetrics());
    setSecurityEvents(generateSecurityEvents());
    setComplianceStandards(generateComplianceStandards());

    // Simulate real-time updates
    if (realTimeMonitoring) {
      const interval = setInterval(() => {
        setSecurityMetrics(generateSecurityMetrics());
        setSecurityEvents(generateSecurityEvents());
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [realTimeMonitoring]);

  const runSecurityScan = async () => {
    setIsScanning(true);
    
    // Simulate security scan
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Generate new security event
    const newEvent: SecurityEvent = {
      id: Date.now().toString(),
      type: 'compliance',
      severity: 'low',
      title: 'Security Scan Completed',
      description: 'Comprehensive security scan found no new vulnerabilities. All systems secure.',
      timestamp: new Date(),
      status: 'resolved',
      affectedUsers: 0
    };
    
    setSecurityEvents(prev => [newEvent, ...prev]);
    setIsScanning(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'secure':
      case 'compliant':
      case 'passed':
      case 'resolved': 
        return 'text-green-600';
      case 'warning':
      case 'partial':
      case 'pending':
      case 'investigating': 
        return 'text-yellow-600';
      case 'critical':
      case 'non-compliant':
      case 'failed':
      case 'active': 
        return 'text-red-600';
      default: 
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'secure':
      case 'compliant':
      case 'passed':
      case 'resolved': 
        return CheckCircle;
      case 'warning':
      case 'partial':
      case 'pending':
      case 'investigating': 
        return Clock;
      case 'critical':
      case 'non-compliant':
      case 'failed':
      case 'active': 
        return XCircle;
      default: 
        return AlertTriangle;
    }
  };

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            Enterprise Security Center
          </h2>
          <p className="text-muted-foreground mt-2">
            Comprehensive security monitoring and compliance management
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Real-time Monitoring</label>
            <Switch
              checked={realTimeMonitoring}
              onCheckedChange={setRealTimeMonitoring}
            />
          </div>
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            Phase 4: Active
          </Badge>
        </div>
      </div>

      {/* Security Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {securityMetrics.map((metric, index) => {
          const StatusIcon = getStatusIcon(metric.status);
          
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                  <StatusIcon className={cn("h-4 w-4", getStatusColor(metric.status))} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {metric.value}{metric.unit}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {metric.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Security Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Security Events
              </CardTitle>
              <Button 
                onClick={runSecurityScan} 
                disabled={isScanning}
                size="sm"
              >
                {isScanning ? (
                  <>
                    <Activity className="w-4 h-4 mr-2 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Run Scan
                  </>
                )}
              </Button>
            </div>
            <CardDescription>
              Real-time security events and threat detection
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {securityEvents.map((event, index) => {
              const StatusIcon = getStatusIcon(event.status);
              
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{event.title}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant={getSeverityBadgeVariant(event.severity)}>
                        {event.severity}
                      </Badge>
                      <StatusIcon className={cn("w-4 h-4", getStatusColor(event.status))} />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{event.timestamp.toLocaleString()}</span>
                    <span>{event.affectedUsers} users affected</span>
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>

        {/* Compliance Standards */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fingerprint className="w-5 h-5" />
              Compliance Standards
            </CardTitle>
            <CardDescription>
              Regulatory compliance and certification status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {complianceStandards.map((standard, index) => {
              const StatusIcon = getStatusIcon(standard.status);
              
              return (
                <motion.div
                  key={standard.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{standard.name}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{standard.score}%</span>
                      <StatusIcon className={cn("w-4 h-4", getStatusColor(standard.status))} />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    {standard.requirements.map((req, reqIndex) => {
                      const ReqIcon = getStatusIcon(req.status);
                      
                      return (
                        <div key={reqIndex} className="flex items-center gap-2 text-sm">
                          <ReqIcon className={cn("w-3 h-3", getStatusColor(req.status))} />
                          <span className="flex-1">{req.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Security Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Active Security Controls
          </CardTitle>
          <CardDescription>
            Real-time status of security measures and protection systems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <Shield className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-sm">Web Application Firewall</p>
                <p className="text-xs text-green-600">Active & Monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <Key className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-sm">Multi-Factor Authentication</p>
                <p className="text-xs text-green-600">98.5% Adoption</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <Eye className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-sm">Intrusion Detection</p>
                <p className="text-xs text-green-600">Real-time Monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <Zap className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-sm">DDoS Protection</p>
                <p className="text-xs text-green-600">Auto-mitigation Active</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnterpriseSecurityDashboard;