import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Phone, PhoneCall, PhoneMissed, Search, Plus, Clock, Calendar, Inbox } from 'lucide-react';
import { useCRMActivities } from '@/hooks/crm/useCRMActivities';
import { format } from 'date-fns';

const CallManagement: React.FC = () => {
  const { activities, isLoading, createActivity, completeActivity, isCreating } = useCRMActivities();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isNewCallOpen, setIsNewCallOpen] = useState(false);
  const [newCall, setNewCall] = useState({ title: '', description: '', due_date: '', priority: 'medium', client_id: '' });

  const calls = useMemo(() => activities.filter(a => a.activity_type === 'call'), [activities]);

  const filteredCalls = useMemo(() => {
    let filtered = calls;
    if (searchQuery) {
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (statusFilter === 'completed') filtered = filtered.filter(c => !!c.completed_at);
    else if (statusFilter === 'pending') filtered = filtered.filter(c => !c.completed_at);
    return filtered.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [calls, searchQuery, statusFilter]);

  const totalCalls = calls.length;
  const completedCalls = calls.filter(c => c.completed_at).length;
  const pendingCalls = calls.filter(c => !c.completed_at).length;

  const handleCreate = async () => {
    if (!newCall.title || !newCall.client_id) return;
    await createActivity({
      title: newCall.title,
      description: newCall.description || null,
      activity_type: 'call',
      priority: newCall.priority,
      due_date: newCall.due_date || null,
      client_id: newCall.client_id,
      assigned_to: null, completed_at: null, created_by: null,
    });
    setNewCall({ title: '', description: '', due_date: '', priority: 'medium', client_id: '' });
    setIsNewCallOpen(false);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search calls..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsNewCallOpen(true)}><Plus className="h-4 w-4 mr-2" />Log Call</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total Calls</p><p className="text-2xl font-bold">{totalCalls}</p></div><Phone className="h-8 w-8 text-primary" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completed</p><p className="text-2xl font-bold">{completedCalls}</p></div><PhoneCall className="h-8 w-8 text-green-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Pending</p><p className="text-2xl font-bold">{pendingCalls}</p></div><Clock className="h-8 w-8 text-orange-600" /></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Call History</CardTitle></CardHeader>
        <CardContent>
          {filteredCalls.length === 0 ? (
            <div className="text-center py-12">
              <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No calls recorded</h3>
              <p className="text-muted-foreground mb-4">Log your first call to start tracking</p>
              <Button onClick={() => setIsNewCallOpen(true)}><Plus className="h-4 w-4 mr-2" />Log Call</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCalls.map(call => (
                <div key={call.id} className={`flex items-start gap-3 p-4 border rounded-lg hover:bg-accent/50 ${call.completed_at ? 'opacity-60' : ''}`}>
                  <div className="p-2 rounded-lg bg-accent/50"><Phone className="h-4 w-4" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-medium ${call.completed_at ? 'line-through' : ''}`}>{call.title}</span>
                      {call.priority && <Badge variant={call.priority === 'high' || call.priority === 'urgent' ? 'destructive' : 'secondary'} className="text-xs">{call.priority}</Badge>}
                    </div>
                    {call.description && <p className="text-sm text-muted-foreground mt-1">{call.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {call.due_date && <span><Calendar className="h-3 w-3 inline mr-1" />{format(new Date(call.due_date), 'MMM d, yyyy')}</span>}
                      {call.completed_at && <span className="text-green-600">Completed: {format(new Date(call.completed_at), 'MMM d')}</span>}
                    </div>
                  </div>
                  {!call.completed_at && (
                    <Button size="sm" variant="outline" onClick={() => completeActivity(call.id)}>Complete</Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isNewCallOpen} onOpenChange={setIsNewCallOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log Call</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Call subject" value={newCall.title} onChange={e => setNewCall(p => ({ ...p, title: e.target.value }))} />
            <Textarea placeholder="Notes / outcome" value={newCall.description} onChange={e => setNewCall(p => ({ ...p, description: e.target.value }))} />
            <Input placeholder="Client ID" value={newCall.client_id} onChange={e => setNewCall(p => ({ ...p, client_id: e.target.value }))} />
            <Button onClick={handleCreate} disabled={isCreating || !newCall.title} className="w-full">
              {isCreating ? 'Logging...' : 'Log Call'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CallManagement;
