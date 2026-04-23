import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface AuditLogEntry {
  id: string;
  booking_id: string;
  event_type: string;
  actor_type: string;
  actor_id: string | null;
  old_values: any;
  new_values: any;
  metadata: any;
  ip_address: string | null;
  created_at: string;
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  created: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  staff_created: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  payment_completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  status_change_confirmed: 'bg-primary/10 text-primary',
  status_change_cancelled: 'bg-destructive/10 text-destructive',
  status_change_checked_in: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  status_change_completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  status_change_no_show: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  auto_expired: 'bg-muted text-muted-foreground',
};

const PAGE_SIZE = 25;

export const BookingAuditLogPanel: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [actorFilter, setActorFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('booking_audit_log')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (eventFilter !== 'all') {
        query = query.ilike('event_type', `%${eventFilter}%`);
      }
      if (actorFilter !== 'all') {
        query = query.eq('actor_type', actorFilter);
      }
      if (search) {
        query = query.or(`booking_id.ilike.%${search}%,actor_id.ilike.%${search}%`);
      }

      const { data, count, error } = await query;
      if (error) throw error;
      setLogs((data as AuditLogEntry[]) || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [page, eventFilter, actorFilter, search]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const formatEventType = (type: string) => type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Booking Audit Log
          <Badge variant="secondary" className="ml-2">{totalCount} entries</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by booking ID or actor..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="pl-9"
            />
          </div>
          <Select value={eventFilter} onValueChange={(v) => { setEventFilter(v); setPage(0); }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Event type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="created">Created</SelectItem>
              <SelectItem value="staff_created">Staff Created</SelectItem>
              <SelectItem value="payment">Payment</SelectItem>
              <SelectItem value="status_change">Status Change</SelectItem>
              <SelectItem value="auto_expired">Auto Expired</SelectItem>
            </SelectContent>
          </Select>
          <Select value={actorFilter} onValueChange={(v) => { setActorFilter(v); setPage(0); }}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Actor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actors</SelectItem>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="webhook">Webhook</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Booking ID</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No audit logs found</TableCell>
                </TableRow>
              ) : logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                    {format(new Date(log.created_at), 'MMM d, HH:mm:ss')}
                  </TableCell>
                  <TableCell>
                    <Badge className={EVENT_TYPE_COLORS[log.event_type] || 'bg-muted text-muted-foreground'} variant="secondary">
                      {formatEventType(log.event_type)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="capitalize">{log.actor_type}</span>
                    {log.actor_id && (
                      <span className="text-muted-foreground text-xs block truncate max-w-[120px]">{log.actor_id.slice(0, 8)}...</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground truncate max-w-[120px]">
                    {log.booking_id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-xs max-w-[200px]">
                    {log.old_values && log.new_values ? (
                      <span>
                        {Object.keys(log.new_values as Record<string, any>).map(k => (
                          <span key={k} className="block">
                            <span className="text-muted-foreground">{k}:</span>{' '}
                            <span className="line-through text-destructive/70">{String((log.old_values as any)?.[k] ?? '')}</span>
                            {' → '}
                            <span className="text-green-600 dark:text-green-400">{String((log.new_values as any)[k])}</span>
                          </span>
                        ))}
                      </span>
                    ) : log.metadata ? (
                      <span className="text-muted-foreground">{JSON.stringify(log.metadata).slice(0, 80)}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
