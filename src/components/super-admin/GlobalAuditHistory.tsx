/**
 * GlobalAuditHistory — Super Admin surface showing all audit log entries
 * across the platform. Reads from audit_logs table.
 */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Search, Shield, AlertTriangle, Info } from 'lucide-react';
import { format } from 'date-fns';

interface AuditEntry {
  id: string;
  user_id: string | null;
  action: string;
  resource_type?: string;
  resource_id?: string;
  severity?: string;
  details?: Record<string, any>;
  created_at: string;
}

export const GlobalAuditHistory: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['global-audit-history', severityFilter],
    queryFn: async () => {
      let query = supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (severityFilter !== 'all') {
        query = query.eq('severity', severityFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as AuditEntry[];
    },
  });

  const filtered = entries.filter(e =>
    !searchTerm ||
    e.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.resource_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.user_id?.includes(searchTerm)
  );

  const severityIcon = (severity?: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-3 w-3 text-destructive" />;
      case 'high': return <Shield className="h-3 w-3 text-orange-500" />;
      default: return <Info className="h-3 w-3 text-muted-foreground" />;
    }
  };

  const severityColor = (severity?: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Global Audit History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search actions, resources, users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <ScrollArea className="h-[500px]">
          {isLoading ? (
            <p className="text-muted-foreground text-sm p-4">Loading audit entries...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No audit entries found</p>
          ) : (
            <div className="space-y-2">
              {filtered.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                  {severityIcon(entry.severity)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium">{entry.action}</span>
                      {entry.resource_type && (
                        <Badge variant="outline" className="text-xs">
                          {entry.resource_type}
                        </Badge>
                      )}
                      {entry.severity && (
                        <Badge variant={severityColor(entry.severity) as any} className="text-xs">
                          {entry.severity}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-muted-foreground">
                        {entry.user_id?.slice(0, 8) || 'system'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(entry.created_at), 'MMM d, HH:mm:ss')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default GlobalAuditHistory;
