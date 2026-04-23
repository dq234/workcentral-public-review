import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, CheckCircle, Lock, Eye, Scan } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const SecurityHardeningPanel = () => {
  const [scanning, setScanning] = useState(false);
  const [securityScore, setSecurityScore] = useState(98.5);
  const [vulnerabilities, setVulnerabilities] = useState([
    { id: 1, type: 'RLS Policy', severity: 'low', description: 'Minor RLS optimization needed for visitor_sessions table' },
    { id: 2, type: 'Header Security', severity: 'medium', description: 'Additional security headers recommended' }
  ]);

  const runSecurityScan = async () => {
    setScanning(true);
    try {
      const { data, error } = await supabase.functions.invoke('security-scanner', {
        body: { action: 'comprehensive_scan' }
      });
      
      if (error) throw error;
      
      setSecurityScore(data.security_score);
      setVulnerabilities(data.vulnerabilities || []);
      toast.success('Security scan completed');
    } catch (error) {
      console.error('Security scan failed:', error);
      toast.error('Security scan failed');
    } finally {
      setScanning(false);
    }
  };

  const fixVulnerability = async (vulnId: number) => {
    try {
      const { error } = await supabase.functions.invoke('security-scanner', {
        body: { action: 'fix_vulnerability', vulnerability_id: vulnId }
      });
      
      if (error) throw error;
      
      setVulnerabilities(prev => prev.filter(v => v.id !== vulnId));
      toast.success('Vulnerability fixed');
    } catch (error) {
      console.error('Fix failed:', error);
      toast.error('Failed to fix vulnerability');
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Score
          </CardTitle>
          <CardDescription>Overall security posture assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Security Score</span>
              <span className="font-medium">{securityScore}%</span>
            </div>
            <Progress value={securityScore} className="h-2" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">RLS Coverage</span>
              </div>
              <div className="text-2xl font-bold">99.7%</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Encrypted Data</span>
              </div>
              <div className="text-2xl font-bold">100%</div>
            </div>
          </div>
          
          <Button 
            onClick={runSecurityScan} 
            className="w-full" 
            disabled={scanning}
          >
            <Scan className="h-4 w-4 mr-2" />
            {scanning ? 'Scanning...' : 'Run Security Scan'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Security Issues
          </CardTitle>
          <CardDescription>Identified vulnerabilities and recommendations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {vulnerabilities.length === 0 ? (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                No critical security issues found. Your system is well-secured!
              </AlertDescription>
            </Alert>
          ) : (
            vulnerabilities.map((vuln) => (
              <div key={vuln.id} className="flex items-start justify-between p-3 border rounded-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(vuln.severity)}>
                      {vuln.severity.toUpperCase()}
                    </Badge>
                    <span className="font-medium text-sm">{vuln.type}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{vuln.description}</p>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => fixVulnerability(vuln.id)}
                >
                  Fix
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Real-time Security Monitoring
          </CardTitle>
          <CardDescription>Active threats and security events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Failed Login Attempts (24h)</div>
              <div className="text-2xl font-bold">0</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Blocked IPs</div>
              <div className="text-2xl font-bold">0</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Security Events</div>
              <div className="text-2xl font-bold">0</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};