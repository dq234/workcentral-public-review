import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertTriangle,
  Brain,
  Shield
} from 'lucide-react';
import { useAIAuditLogs } from '../hooks/useAIPlacement';
import { format } from 'date-fns';

interface AIAuditLogViewerProps {
  tenantId: string;
  limit?: number;
}

const AIAuditLogViewer: React.FC<AIAuditLogViewerProps> = ({ tenantId, limit = 100 }) => {
  const { data: logs, isLoading } = useAIAuditLogs(tenantId, limit);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'compute_features':
        return <Brain className="h-4 w-4 text-blue-500" />;
      case 'compute_job_profile':
        return <FileText className="h-4 w-4 text-purple-500" />;
      case 'generate_match':
        return <Brain className="h-4 w-4 text-green-500" />;
      case 'generate_forecast':
        return <Brain className="h-4 w-4 text-orange-500" />;
      case 'skipped_ai_disabled':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Badge variant="outline" className="text-green-600 border-green-600">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case 'skipped':
        return (
          <Badge variant="secondary">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Skipped
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Error
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatAction = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading audit logs...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          AI Audit Trail
        </CardTitle>
        <CardDescription>
          Complete log of all AI actions with inputs, outputs, and PII redaction summaries
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!logs || logs.length === 0 ? (
          <div className="py-8 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No AI actions recorded yet. Actions will appear here when AI features are used.
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[500px]">
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {getActionIcon(log.action)}
                      <div>
                        <div className="font-medium">{formatAction(log.action)}</div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {format(new Date(log.created_at), 'MMM d, yyyy HH:mm:ss')}
                          {log.latency_ms && (
                            <span className="text-xs">({log.latency_ms}ms)</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {getStatusBadge(log.status)}
                  </div>

                  {/* Input/Output References */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1">Input</div>
                      <div className="p-2 bg-muted/50 rounded text-xs font-mono overflow-x-auto">
                        {JSON.stringify(log.input_ref, null, 2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-muted-foreground mb-1">Output</div>
                      <div className="p-2 bg-muted/50 rounded text-xs font-mono overflow-x-auto">
                        {JSON.stringify(log.output_ref, null, 2)}
                      </div>
                    </div>
                  </div>

                  {/* Redaction Summary */}
                  {log.redaction_summary && Object.keys(log.redaction_summary).length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        PII Redaction Summary
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(log.redaction_summary as any).fields_redacted?.map((field: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {field} redacted
                          </Badge>
                        ))}
                        {(log.redaction_summary as any).pii_count !== undefined && (
                          <Badge variant="outline" className="text-xs">
                            {(log.redaction_summary as any).pii_count} PII items protected
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Error Message */}
                  {log.error_message && (
                    <div className="mt-3 p-2 bg-destructive/10 text-destructive rounded text-sm">
                      {log.error_message}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default AIAuditLogViewer;
