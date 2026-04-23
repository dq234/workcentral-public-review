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
import { Calendar, CalendarDays, Clock, Search, Plus, Video, RefreshCw, Inbox } from 'lucide-react';
import { useCRMActivities } from '@/hooks/crm/useCRMActivities';
import { format } from 'date-fns';

const MeetingScheduler: React.FC = () => {
  const { activities, isLoading, createActivity, completeActivity, isCreating } = useCRMActivities();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isNewMeetingOpen, setIsNewMeetingOpen] = useState(false);
  const [newMeeting, setNewMeeting] = useState({ title: '', description: '', due_date: '', priority: 'medium', client_id: '' });

  const meetings = useMemo(() => activities.filter(a => a.activity_type === 'meeting'), [activities]);

  const filteredMeetings = useMemo(() => {
    let filtered = meetings;
    if (searchQuery) {
      filtered = filtered.filter(m =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (statusFilter === 'completed') filtered = filtered.filter(m => !!m.completed_at);
    else if (statusFilter === 'scheduled') filtered = filtered.filter(m => !m.completed_at);
    return filtered.sort((a, b) => new Date(a.due_date || 0).getTime() - new Date(b.due_date || 0).getTime());
  }, [meetings, searchQuery, statusFilter]);

  const totalMeetings = meetings.length;
  const scheduledMeetings = meetings.filter(m => !m.completed_at).length;
  const completedMeetings = meetings.filter(m => !!m.completed_at).length;
  const todayMeetings = meetings.filter(m => {
    if (!m.due_date) return false;
    return new Date(m.due_date).toDateString() === new Date().toDateString() && !m.completed_at;
  }).length;

  const handleCreate = async () => {
    if (!newMeeting.title || !newMeeting.client_id) return;
    await createActivity({
      title: newMeeting.title,
      description: newMeeting.description || null,
      activity_type: 'meeting',
      priority: newMeeting.priority,
      due_date: newMeeting.due_date || null,
      client_id: newMeeting.client_id,
      assigned_to: null, completed_at: null, created_by: null,
    });
    setNewMeeting({ title: '', description: '', due_date: '', priority: 'medium', client_id: '' });
    setIsNewMeetingOpen(false);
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
            <Input placeholder="Search meetings..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsNewMeetingOpen(true)}><Plus className="h-4 w-4 mr-2" />Schedule Meeting</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total</p><p className="text-2xl font-bold">{totalMeetings}</p></div><Calendar className="h-8 w-8 text-primary" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Scheduled</p><p className="text-2xl font-bold">{scheduledMeetings}</p></div><CalendarDays className="h-8 w-8 text-blue-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Today</p><p className="text-2xl font-bold">{todayMeetings}</p></div><Clock className="h-8 w-8 text-orange-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completed</p><p className="text-2xl font-bold">{completedMeetings}</p></div><Video className="h-8 w-8 text-green-600" /></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Meetings</CardTitle></CardHeader>
        <CardContent>
          {filteredMeetings.length === 0 ? (
            <div className="text-center py-12">
              <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No meetings found</h3>
              <p className="text-muted-foreground mb-4">Schedule your first meeting to get started</p>
              <Button onClick={() => setIsNewMeetingOpen(true)}><Plus className="h-4 w-4 mr-2" />Schedule Meeting</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMeetings.map(meeting => (
                <div key={meeting.id} className={`flex items-start gap-3 p-4 border rounded-lg hover:bg-accent/50 ${meeting.completed_at ? 'opacity-60' : ''}`}>
                  <div className="p-2 rounded-lg bg-accent/50"><Video className="h-4 w-4" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-medium ${meeting.completed_at ? 'line-through' : ''}`}>{meeting.title}</span>
                      {meeting.priority && <Badge variant={meeting.priority === 'high' || meeting.priority === 'urgent' ? 'destructive' : 'secondary'} className="text-xs">{meeting.priority}</Badge>}
                    </div>
                    {meeting.description && <p className="text-sm text-muted-foreground mt-1">{meeting.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {meeting.due_date && <span>Scheduled: {format(new Date(meeting.due_date), 'MMM d, yyyy h:mm a')}</span>}
                      {meeting.completed_at && <span className="text-green-600">Completed: {format(new Date(meeting.completed_at), 'MMM d')}</span>}
                    </div>
                  </div>
                  {!meeting.completed_at && (
                    <Button size="sm" variant="outline" onClick={() => completeActivity(meeting.id)}>Complete</Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isNewMeetingOpen} onOpenChange={setIsNewMeetingOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule Meeting</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Meeting title" value={newMeeting.title} onChange={e => setNewMeeting(p => ({ ...p, title: e.target.value }))} />
            <Textarea placeholder="Description" value={newMeeting.description} onChange={e => setNewMeeting(p => ({ ...p, description: e.target.value }))} />
            <Input placeholder="Client ID" value={newMeeting.client_id} onChange={e => setNewMeeting(p => ({ ...p, client_id: e.target.value }))} />
            <Input type="datetime-local" value={newMeeting.due_date} onChange={e => setNewMeeting(p => ({ ...p, due_date: e.target.value }))} />
            <Button onClick={handleCreate} disabled={isCreating || !newMeeting.title} className="w-full">
              {isCreating ? 'Scheduling...' : 'Schedule Meeting'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MeetingScheduler;
