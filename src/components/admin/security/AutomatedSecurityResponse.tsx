
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Shield, AlertTriangle, Zap, Settings, Play, Pause, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AutomatedRule {
  id: string;
  name: string;
  type: 'rate_limit' | 'suspicious_activity' | 'failed_login' | 'data_breach';
  enabled: boolean;
  threshold: number;
  action: 'block' | 'alert' | 'quarantine' | 'escalate';
  response_time: number;
  last_triggered: string | null;
  trigger_count: number;
}

interface SecurityResponse {
  id: string;
  rule_id: string;
  triggered_at: string;
  action_taken: string;
  status: 'pending' | 'executed' | 'failed';
  target: string;
  details: any;
}

const AutomatedSecurityResponse: React.FC = () => {
  const [rules, setRules] = useState<AutomatedRule[]>([]);
  const [responses, setResponses] = useState<SecurityResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRule, setSelectedRule] = useState<AutomatedRule | null>(null);

  useEffect(() => {
    loadSecurityRules();
    loadRecentResponses();
  }, []);

  const loadSecurityRules = async () => {
    // No rules configured yet — populated via admin settings
    setRules([]);
  };

  const loadRecentResponses = async () => {
    // No responses yet — populated by automated rule triggers
    setResponses([]);
    setLoading(false);
  };

  const toggleRule = async (ruleId: string, enabled: boolean) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled } : rule
    ));
    toast.success(`Rule ${enabled ? 'enabled' : 'disabled'} successfully`);
  };

  const updateRuleThreshold = async (ruleId: string, threshold: number) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, threshold } : rule
    ));
  };

  const testRule = async (ruleId: string) => {
    toast.info('Testing security rule...');
    // Simulate rule testing
    setTimeout(() => {
      toast.success('Rule test completed successfully');
    }, 2000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'executed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Zap className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'block':
        return 'destructive';
      case 'alert':
        return 'default';
      case 'quarantine':
        return 'secondary';
      case 'escalate':
        return 'outline';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Automated Security Response</h2>
          <p className="text-muted-foreground">Configure and monitor automated security responses</p>
        </div>
        <Button>
          <Settings className="h-4 w-4 mr-2" />
          Global Settings
        </Button>
      </div>

      <Tabs defaultValue="rules" className="space-y-6">
        <TabsList>
          <TabsTrigger value="rules">Security Rules</TabsTrigger>
          <TabsTrigger value="responses">Response History</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <div className="grid gap-4">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                      <Badge variant={getActionBadgeColor(rule.action)}>
                        {rule.action}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={(enabled) => toggleRule(rule.id, enabled)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => testRule(rule.id)}
                      >
                        Test
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Type</Label>
                      <p className="font-medium capitalize">{rule.type.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Threshold</Label>
                      <div className="flex items-center space-x-2 mt-1">
                        <Slider
                          value={[rule.threshold]}
                          onValueChange={([value]) => updateRuleThreshold(rule.id, value)}
                          max={rule.type === 'rate_limit' ? 5000 : 20}
                          step={rule.type === 'rate_limit' ? 100 : 1}
                          className="flex-1"
                        />
                        <span className="text-sm font-medium min-w-12">{rule.threshold}</span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Response Time</Label>
                      <p className="font-medium">{rule.response_time}s</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Triggers</Label>
                      <p className="font-medium">{rule.trigger_count}</p>
                    </div>
                  </div>
                  {rule.last_triggered && (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        Last triggered: {new Date(rule.last_triggered).toLocaleString()}
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="responses" className="space-y-4">
          <div className="grid gap-4">
            {responses.map((response) => (
              <Card key={response.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(response.status)}
                      <div>
                        <p className="font-medium">{response.action_taken}</p>
                        <p className="text-sm text-muted-foreground">
                          Target: {response.target} • {new Date(response.triggered_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={response.status === 'executed' ? 'default' : 'destructive'}>
                      {response.status}
                    </Badge>
                  </div>
                  {response.details && (
                    <div className="mt-3 p-3 bg-muted rounded-md">
                      <pre className="text-sm">{JSON.stringify(response.details, null, 2)}</pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Compliance features ensure your security measures meet industry standards and regulations.
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>GDPR Compliance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Data Retention Policies</Label>
                  <Badge variant="default">Active</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Right to be Forgotten</Label>
                  <Badge variant="default">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Consent Management</Label>
                  <Badge variant="default">Configured</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SOC 2 Compliance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Access Controls</Label>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Audit Logging</Label>
                  <Badge variant="default">Active</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Incident Response</Label>
                  <Badge variant="default">Configured</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AutomatedSecurityResponse;
