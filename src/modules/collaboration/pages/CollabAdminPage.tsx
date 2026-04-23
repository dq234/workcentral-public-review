import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useRetentionPolicies } from '../hooks/useRetentionPolicies';
import { useCollabExport, type ExportLog } from '../hooks/useCollabExport';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Shield, 
  Download, 
  Clock, 
  FileText, 
  Activity,
  Loader2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function CollabAdminPage() {
  const { activeWorkspaceId } = useTenantIsolation();
  const { policy, isLoading: policyLoading, upsertPolicy } = useRetentionPolicies(activeWorkspaceId);
  const { exportLogs, logsLoading, isExporting, triggerExport } = useCollabExport(activeWorkspaceId);
  
  const [retentionForm, setRetentionForm] = useState({
    messages_retention_days: policy?.messages_retention_days || 365,
    files_retention_days: policy?.files_retention_days || 730,
    docs_retention_days: policy?.docs_retention_days || 730,
    audit_logs_retention_days: policy?.audit_logs_retention_days || 1095,
  });

  // Sync form when policy loads
  React.useEffect(() => {
    if (policy) {
      setRetentionForm({
        messages_retention_days: policy.messages_retention_days,
        files_retention_days: policy.files_retention_days,
        docs_retention_days: policy.docs_retention_days,
        audit_logs_retention_days: policy.audit_logs_retention_days,
      });
    }
  }, [policy]);

  // Fetch AI run logs
  const { data: aiLogs = [], isLoading: aiLogsLoading } = useQuery({
    queryKey: ['collab-ai-logs', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('ai_run_logs')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: !!activeWorkspaceId,
  });

  const handleSaveRetention = () => {
    upsertPolicy.mutate(retentionForm);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'processing': return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (!activeWorkspaceId) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Please select a workspace to access admin settings.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/internal/collaboration">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Collaboration Admin
          </h1>
          <p className="text-muted-foreground">
            Manage retention policies, exports, and audit logs
          </p>
        </div>
      </div>

      <Tabs defaultValue="retention" className="space-y-6">
        <TabsList>
          <TabsTrigger value="retention" className="gap-2">
            <Clock className="h-4 w-4" />
            Retention
          </TabsTrigger>
          <TabsTrigger value="exports" className="gap-2">
            <Download className="h-4 w-4" />
            Exports
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2">
            <Activity className="h-4 w-4" />
            AI Audit
          </TabsTrigger>
        </TabsList>

        {/* Retention Policies Tab */}
        <TabsContent value="retention">
          <Card>
            <CardHeader>
              <CardTitle>Data Retention Policies</CardTitle>
              <CardDescription>
                Configure how long different types of collaboration data are retained.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {policyLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Messages Retention (days)</Label>
                      <Input
                        type="number"
                        min={30}
                        max={3650}
                        value={retentionForm.messages_retention_days}
                        onChange={(e) => setRetentionForm(prev => ({
                          ...prev,
                          messages_retention_days: parseInt(e.target.value) || 365
                        }))}
                      />
                      <p className="text-xs text-muted-foreground">
                        Chat messages older than this will be archived
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Files Retention (days)</Label>
                      <Input
                        type="number"
                        min={30}
                        max={3650}
                        value={retentionForm.files_retention_days}
                        onChange={(e) => setRetentionForm(prev => ({
                          ...prev,
                          files_retention_days: parseInt(e.target.value) || 730
                        }))}
                      />
                      <p className="text-xs text-muted-foreground">
                        Drive files older than this will be archived
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Documents Retention (days)</Label>
                      <Input
                        type="number"
                        min={30}
                        max={3650}
                        value={retentionForm.docs_retention_days}
                        onChange={(e) => setRetentionForm(prev => ({
                          ...prev,
                          docs_retention_days: parseInt(e.target.value) || 730
                        }))}
                      />
                      <p className="text-xs text-muted-foreground">
                        Collaborative docs older than this will be archived
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Audit Logs Retention (days)</Label>
                      <Input
                        type="number"
                        min={365}
                        max={3650}
                        value={retentionForm.audit_logs_retention_days}
                        onChange={(e) => setRetentionForm(prev => ({
                          ...prev,
                          audit_logs_retention_days: parseInt(e.target.value) || 1095
                        }))}
                      />
                      <p className="text-xs text-muted-foreground">
                        Minimum 1 year for compliance
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end">
                    <Button onClick={handleSaveRetention} disabled={upsertPolicy.isPending}>
                      {upsertPolicy.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Save Retention Policy
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Exports Tab */}
        <TabsContent value="exports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Export Collaboration Data</CardTitle>
              <CardDescription>
                Download workspace data for compliance, backup, or migration purposes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => triggerExport('messages')}
                  disabled={isExporting}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Messages
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => triggerExport('docs')}
                  disabled={isExporting}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Docs
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => triggerExport('files')}
                  disabled={isExporting}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Files
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => triggerExport('links')}
                  disabled={isExporting}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Export Links
                </Button>
                <Button 
                  onClick={() => triggerExport('full')}
                  disabled={isExporting}
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Full Export
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export History</CardTitle>
              <CardDescription>Recent data exports from this workspace</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                {logsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : exportLogs.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No exports yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {exportLogs.map((log) => (
                      <div 
                        key={log.id} 
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(log.status)}
                          <div>
                            <p className="font-medium text-sm capitalize">{log.export_type} Export</p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(log.created_at), 'MMM d, yyyy h:mm a')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {log.record_count && (
                            <p className="text-sm">{log.record_count} records</p>
                          )}
                          <Badge variant={log.status === 'completed' ? 'default' : log.status === 'failed' ? 'destructive' : 'secondary'}>
                            {log.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Audit Tab */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>AI Operations Log</CardTitle>
              <CardDescription>
                Track AI-powered operations like summarization, task generation, and insights.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {aiLogsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : aiLogs.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No AI operations logged yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {aiLogs.map((log: any) => (
                      <div 
                        key={log.id} 
                        className="flex items-center justify-between p-3 rounded-lg border"
                      >
                        <div className="flex items-center gap-3">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-sm">{log.action}</p>
                            <p className="text-xs text-muted-foreground">
                              {log.model || 'Unknown model'} • {log.latency_ms || 0}ms
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(log.created_at), 'MMM d, h:mm a')}
                          </p>
                          <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                            {log.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
