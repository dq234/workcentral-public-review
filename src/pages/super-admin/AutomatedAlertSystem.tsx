import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  AlertTriangle, Bell, Mail, MessageSquare, Zap, Settings, Users, Clock,
  CheckCircle, XCircle, Plus, Edit, Trash2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

const AutomatedAlertSystem: React.FC = () => {
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [ruleForm, setRuleForm] = useState({ name: '', condition: '', action: 'email', threshold: 80, enabled: true });

  // Fetch alert rules from DB
  const { data: alertRules = [], isLoading: rulesLoading } = useQuery({
    queryKey: ['alert-rules'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alert_rules')
        .select('*, service:service_status(service_name, status)')
        .order('created_at', { ascending: false });
      if (error) { console.error('Error fetching alert rules:', error); return []; }
      return data;
    },
  });

  // Fetch hub_ops_alerts as recent triggered alerts
  const { data: recentAlerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ['hub-ops-alerts-recent'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hub_ops_alerts')
        .select('*')
        .order('triggered_at', { ascending: false })
        .limit(50);
      if (error) { console.error('Error fetching hub ops alerts:', error); return []; }
      return data;
    },
  });

  // Fetch service_configurations for notification channels
  const { data: serviceConfigs = [] } = useQuery({
    queryKey: ['service-configurations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_configurations')
        .select('*')
        .order('name');
      if (error) { console.error('Error fetching service configs:', error); return []; }
      return data;
    },
  });

  // Create alert rule
  const createRule = useMutation({
    mutationFn: async (formData: typeof ruleForm) => {
      const { data, error } = await supabase
        .from('alert_rules')
        .insert({
          name: formData.name,
          condition: formData.condition,
          action: formData.action,
          threshold: formData.threshold,
          enabled: formData.enabled,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert-rules'] });
      toast.success('Alert rule created');
      setCreateDialogOpen(false);
      setRuleForm({ name: '', condition: '', action: 'email', threshold: 80, enabled: true });
    },
    onError: () => toast.error('Failed to create alert rule'),
  });

  // Toggle alert rule
  const toggleRule = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const { error } = await supabase.from('alert_rules').update({ enabled }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert-rules'] });
      toast.success('Rule updated');
    },
  });

  // Delete alert rule
  const deleteRule = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('alert_rules').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert-rules'] });
      toast.success('Rule deleted');
    },
  });

  const enabledRules = alertRules.filter(r => r.enabled).length;
  const pendingAlerts = recentAlerts.filter(a => a.status === 'pending').length;
  const sentAlerts = recentAlerts.filter(a => a.status === 'sent').length;

  const getSeverityFromStatus = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
      case 'failed': return 'destructive';
      case 'pending': return 'outline';
      case 'sent': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-background border-b">
        <div className="absolute inset-0 bg-grid-white/10 bg-grid-16 [mask-image:radial-gradient(white,transparent_85%)]" />
        <div className="relative p-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <AlertTriangle className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                    Alert & Notification System
                  </h1>
                  <p className="text-muted-foreground">
                    Smart alerting, escalation workflows, and multi-channel notification management
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="flex items-center gap-2 px-3 py-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="font-medium">{pendingAlerts} Pending</span>
              </Badge>
              <Badge variant="secondary" className="px-3 py-2">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                {sentAlerts} Sent
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-600 dark:text-red-400 text-sm font-medium">Pending Alerts</p>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{pendingAlerts}</p>
                </div>
                <div className="p-3 bg-red-100 dark:bg-red-900/40 rounded-full">
                  <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">Alert Rules</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{alertRules.length}</p>
                  <p className="text-xs text-blue-600/70 dark:text-blue-400/70">{enabledRules} enabled</p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-full">
                  <Settings className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm font-medium">Alerts Sent</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">{sentAlerts}</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-full">
                  <Bell className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm font-medium">Services Monitored</p>
                  <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{serviceConfigs.length}</p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-full">
                  <Zap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="rules" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 p-1 bg-muted rounded-lg">
            <TabsTrigger value="rules" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Rules</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Alert History</span>
            </TabsTrigger>
            <TabsTrigger value="services" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Services</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-background">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Rules Tab */}
          <TabsContent value="rules" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Alert Rules ({alertRules.length})</h3>
              <Button className="flex items-center gap-2" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4" /> Create Rule
              </Button>
            </div>

            {rulesLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : alertRules.length === 0 ? (
              <Card><CardContent className="py-8 text-center text-muted-foreground">No alert rules configured yet.</CardContent></Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {alertRules.map((rule) => (
                  <Card key={rule.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <Switch
                            checked={rule.enabled}
                            onCheckedChange={(checked) => toggleRule.mutate({ id: rule.id, enabled: checked })}
                          />
                          <div>
                            <CardTitle className="text-base">{rule.name}</CardTitle>
                            <CardDescription>
                              {rule.service?.service_name ? `Service: ${rule.service.service_name}` : 'Global rule'}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                            {rule.enabled ? 'Active' : 'Disabled'}
                          </Badge>
                          <Button variant="ghost" size="sm" onClick={() => deleteRule.mutate(rule.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <Label className="text-xs text-muted-foreground">Condition</Label>
                          <p className="font-mono">{rule.condition}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Action</Label>
                          <p>{rule.action}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Threshold</Label>
                          <p>{rule.threshold ?? '—'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Alert History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Alert History ({recentAlerts.length})</CardTitle>
                <CardDescription>Recent triggered alerts from hub operations</CardDescription>
              </CardHeader>
              <CardContent>
                {alertsLoading ? (
                  <p className="text-sm text-muted-foreground">Loading…</p>
                ) : recentAlerts.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No alerts triggered yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Triggered</TableHead>
                          <TableHead>Hub</TableHead>
                          <TableHead>Suppression Key</TableHead>
                          <TableHead>Attempts</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Sent At</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentAlerts.map((alert) => (
                          <TableRow key={alert.id}>
                            <TableCell>{format(new Date(alert.triggered_at), 'dd MMM yyyy HH:mm')}</TableCell>
                            <TableCell className="font-mono text-sm">{alert.hub_id.substring(0, 8)}…</TableCell>
                            <TableCell className="max-w-[200px] truncate">{alert.suppression_key}</TableCell>
                            <TableCell>{alert.attempt_count}</TableCell>
                            <TableCell>
                              <Badge variant={getSeverityFromStatus(alert.status)}>{alert.status}</Badge>
                            </TableCell>
                            <TableCell>{alert.sent_at ? format(new Date(alert.sent_at), 'HH:mm:ss') : '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Service Configurations ({serviceConfigs.length})</CardTitle>
                <CardDescription>Monitored services and their health status</CardDescription>
              </CardHeader>
              <CardContent>
                {serviceConfigs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No services configured.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {serviceConfigs.map((svc) => (
                      <div key={svc.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            svc.health_status === 'healthy' ? 'bg-green-500' :
                            svc.health_status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'
                          }`} />
                          <div>
                            <p className="font-medium text-sm">{svc.name}</p>
                            <p className="text-xs text-muted-foreground">{svc.category} · {svc.service_key}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={svc.is_enabled ? 'default' : 'secondary'}>
                            {svc.is_enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                          <Badge variant="outline">{svc.health_status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Global Settings</CardTitle>
                <CardDescription>Configure global alert system settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Alert Retention Period</Label>
                    <Select defaultValue="90">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                        <SelectItem value="180">180 days</SelectItem>
                        <SelectItem value="365">1 year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Default Timezone</Label>
                    <Select defaultValue="utc">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="utc">UTC</SelectItem>
                        <SelectItem value="wat">WAT (Nigeria)</SelectItem>
                        <SelectItem value="est">EST</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="quiet-hours" />
                  <Label htmlFor="quiet-hours">Enable quiet hours</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="auto-resolve" />
                  <Label htmlFor="auto-resolve">Auto-resolve alerts</Label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Rule Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create Alert Rule</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={ruleForm.name} onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })} placeholder="e.g. High CPU Usage" />
            </div>
            <div className="space-y-2">
              <Label>Condition</Label>
              <Input value={ruleForm.condition} onChange={(e) => setRuleForm({ ...ruleForm, condition: e.target.value })} placeholder="e.g. cpu_usage > 85" className="font-mono" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Action</Label>
                <Select value={ruleForm.action} onValueChange={(v) => setRuleForm({ ...ruleForm, action: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="slack">Slack</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="webhook">Webhook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Threshold</Label>
                <Input type="number" value={ruleForm.threshold} onChange={(e) => setRuleForm({ ...ruleForm, threshold: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch checked={ruleForm.enabled} onCheckedChange={(v) => setRuleForm({ ...ruleForm, enabled: v })} />
              <Label>Enable immediately</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => createRule.mutate(ruleForm)} disabled={!ruleForm.name || !ruleForm.condition || createRule.isPending}>
              Create Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AutomatedAlertSystem;
