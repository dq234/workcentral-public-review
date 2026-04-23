import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { 
  Search, Phone, Calendar, CheckSquare, Mail, FileText, MessageCircle, Clock, Inbox, RefreshCw, Plus
} from 'lucide-react';
import { useCRMActivities } from '@/hooks/crm/useCRMActivities';
import { format } from 'date-fns';

const ActivityFeed: React.FC = () => {
  const { activities, isLoading, completeActivity } = useCRMActivities();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredActivities = useMemo(() => {
    let filtered = activities;
    if (searchQuery) {
      filtered = filtered.filter(a =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (typeFilter !== 'all') filtered = filtered.filter(a => a.activity_type === typeFilter);
    if (statusFilter === 'completed') filtered = filtered.filter(a => !!a.completed_at);
    else if (statusFilter === 'pending') filtered = filtered.filter(a => !a.completed_at);
    return filtered.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
  }, [activities, searchQuery, typeFilter, statusFilter]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return Phone;
      case 'meeting': return Calendar;
      case 'task': return CheckSquare;
      case 'email': return Mail;
      case 'note': return FileText;
      default: return MessageCircle;
    }
  };

  const totalActivities = activities.length;
  const completedActivities = activities.filter(a => a.completed_at).length;
  const pendingActivities = activities.filter(a => !a.completed_at).length;
  const todayActivities = activities.filter(a => {
    if (!a.created_at) return false;
    return new Date(a.created_at).toDateString() === new Date().toDateString();
  }).length;

  if (isLoading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search activities..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="call">Calls</SelectItem>
              <SelectItem value="meeting">Meetings</SelectItem>
              <SelectItem value="task">Tasks</SelectItem>
              <SelectItem value="email">Emails</SelectItem>
              <SelectItem value="note">Notes</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total</p><p className="text-2xl font-bold">{totalActivities}</p></div><MessageCircle className="h-8 w-8 text-primary" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completed</p><p className="text-2xl font-bold">{completedActivities}</p></div><CheckSquare className="h-8 w-8 text-green-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Pending</p><p className="text-2xl font-bold">{pendingActivities}</p></div><Clock className="h-8 w-8 text-orange-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Today</p><p className="text-2xl font-bold">{todayActivities}</p></div><Calendar className="h-8 w-8 text-blue-600" /></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Activity Feed</CardTitle></CardHeader>
        <CardContent>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-12">
              <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No activities found</h3>
              <p className="text-muted-foreground">Activities will appear here as they are logged</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map(activity => {
                const ActivityIcon = getActivityIcon(activity.activity_type);
                return (
                  <div key={activity.id} className={`flex items-start gap-3 p-4 border rounded-lg hover:bg-accent/50 ${activity.completed_at ? 'opacity-60' : ''}`}>
                    <div className="p-2 rounded-lg bg-accent/50"><ActivityIcon className="h-4 w-4" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`font-medium ${activity.completed_at ? 'line-through' : ''}`}>{activity.title}</span>
                        <Badge variant="outline" className="text-xs capitalize">{activity.activity_type}</Badge>
                        {activity.priority && <Badge variant={activity.priority === 'high' || activity.priority === 'urgent' ? 'destructive' : 'secondary'} className="text-xs">{activity.priority}</Badge>}
                      </div>
                      {activity.description && <p className="text-sm text-muted-foreground">{activity.description}</p>}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        {activity.due_date && <span>Due: {format(new Date(activity.due_date), 'MMM d, h:mm a')}</span>}
                        {activity.completed_at && <span className="text-green-600">Completed: {format(new Date(activity.completed_at), 'MMM d')}</span>}
                        {activity.created_at && <span>Created: {format(new Date(activity.created_at), 'MMM d')}</span>}
                      </div>
                    </div>
                    {!activity.completed_at && (
                      <Button size="sm" variant="outline" onClick={() => completeActivity(activity.id)}>
                        <CheckSquare className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityFeed;
