import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Search, Download, Filter, Calendar } from 'lucide-react';
import { useAuditLogs } from '@/hooks/dashboard/useSecurityData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const AuditLogViewer: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState('24');
  
  const { data: auditLogs = [], isLoading, refetch } = useAuditLogs({
    action: searchTerm,
    severity: selectedSeverity,
    timeframe: selectedTimeframe
  });

  const handleExport = () => {
    const csvContent = [
      ['Timestamp', 'Action', 'Resource Type', 'User ID', 'Severity', 'IP Address'].join(','),
      ...auditLogs.map(log => [
        new Date(log.created_at).toISOString(),
        log.action,
        log.resource_type,
        log.user_id || 'N/A',
        log.severity,
        log.ip_address || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('delete')) return 'bg-red-50 text-red-700';
    if (action.includes('create')) return 'bg-green-50 text-green-700';
    if (action.includes('update')) return 'bg-blue-50 text-blue-700';
    return 'bg-gray-50 text-gray-700';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Audit Log Viewer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading audit logs...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Audit Log Viewer
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by action..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Severities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24">Last 24 Hours</SelectItem>
              <SelectItem value="168">Last 7 Days</SelectItem>
              <SelectItem value="720">Last 30 Days</SelectItem>
              <SelectItem value="8760">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{auditLogs.length}</div>
            <p className="text-xs text-blue-600">Total Logs</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600">
              {auditLogs.filter(log => log.action.includes('create')).length}
            </div>
            <p className="text-xs text-green-600">Create Actions</p>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-600">
              {auditLogs.filter(log => log.action.includes('update')).length}
            </div>
            <p className="text-xs text-yellow-600">Update Actions</p>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-600">
              {auditLogs.filter(log => log.action.includes('delete')).length}
            </div>
            <p className="text-xs text-red-600">Delete Actions</p>
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {auditLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No audit logs found for the selected criteria</p>
            </div>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`text-xs ${getActionColor(log.action)}`}>
                      {log.action}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {log.resource_type}
                    </Badge>
                    <Badge className={`text-xs ${getSeverityColor(log.severity)}`}>
                      {log.severity}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(log.created_at).toLocaleString()}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  {log.user_id && (
                    <div>
                      <span className="font-medium">User ID: </span>
                      <span className="text-muted-foreground font-mono text-xs">{log.user_id.slice(0, 8)}...</span>
                    </div>
                  )}
                  {log.resource_id && (
                    <div>
                      <span className="font-medium">Resource ID: </span>
                      <span className="text-muted-foreground font-mono text-xs">{log.resource_id.slice(0, 8)}...</span>
                    </div>
                  )}
                  {log.ip_address && (
                    <div>
                      <span className="font-medium">IP Address: </span>
                      <span className="text-muted-foreground">{log.ip_address}</span>
                    </div>
                  )}
                </div>

                {log.details && Object.keys(log.details).length > 0 && (
                  <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
                    <span className="font-medium block mb-1">Details:</span>
                    <pre className="text-muted-foreground overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AuditLogViewer;