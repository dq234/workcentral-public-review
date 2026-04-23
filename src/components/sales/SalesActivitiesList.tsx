import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Activity, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  Calendar,
  Clock,
  CheckCircle,
  User
} from 'lucide-react';
import { useComprehensiveSales } from '@/hooks/sales/useComprehensiveSales';

export const SalesActivitiesList: React.FC = () => {
  const { activities, isLoading } = useComprehensiveSales();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState<string>('all');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || activity.activity_type === typeFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'completed' && activity.completed_at) ||
                         (statusFilter === 'scheduled' && activity.scheduled_at && !activity.completed_at);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone className="h-4 w-4 text-blue-600" />;
      case 'email':
        return <Mail className="h-4 w-4 text-green-600" />;
      case 'meeting':
        return <Calendar className="h-4 w-4 text-purple-600" />;
      case 'demo':
        return <Activity className="h-4 w-4 text-orange-600" />;
      case 'proposal':
        return <Activity className="h-4 w-4 text-indigo-600" />;
      case 'follow_up':
        return <Clock className="h-4 w-4 text-gray-600" />;
      case 'task':
        return <CheckCircle className="h-4 w-4 text-teal-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActivityBadgeVariant = (type: string) => {
    switch (type) {
      case 'call':
        return 'secondary';
      case 'email':
        return 'outline';
      case 'meeting':
        return 'default';
      case 'demo':
        return 'secondary';
      case 'proposal':
        return 'default';
      default:
        return 'outline';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading activities...</p>
        </div>
      </div>
    );
  }

  const activityCounts = {
    total: activities.length,
    completed: activities.filter(a => a.completed_at).length,
    scheduled: activities.filter(a => a.scheduled_at && !a.completed_at).length,
    calls: activities.filter(a => a.activity_type === 'call').length,
    meetings: activities.filter(a => a.activity_type === 'meeting').length,
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Activity type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="call">Call</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="meeting">Meeting</SelectItem>
              <SelectItem value="demo">Demo</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="follow_up">Follow Up</SelectItem>
              <SelectItem value="task">Task</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Log Activity
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Total Activities</span>
            </div>
            <p className="text-2xl font-bold mt-1">{activityCounts.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Completed</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-600">{activityCounts.completed}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium">Scheduled</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-orange-600">{activityCounts.scheduled}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Calls</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-blue-600">{activityCounts.calls}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Meetings</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-purple-600">{activityCounts.meetings}</p>
          </CardContent>
        </Card>
      </div>

      {/* Activities List */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || typeFilter !== 'all' || statusFilter !== 'all' 
                ? 'No activities match your filters' 
                : 'No activities found'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="mt-1">
                    {getActivityIcon(activity.activity_type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium">{activity.subject}</span>
                      <Badge variant={getActivityBadgeVariant(activity.activity_type)}>
                        {activity.activity_type}
                      </Badge>
                      {activity.completed_at ? (
                        <Badge variant="default" className="text-xs">
                          Completed
                        </Badge>
                      ) : activity.scheduled_at ? (
                        <Badge variant="secondary" className="text-xs">
                          Scheduled
                        </Badge>
                      ) : null}
                    </div>
                    
                    {activity.description && (
                      <p className="text-sm text-muted-foreground mb-2">
                        {activity.description}
                      </p>
                    )}

                    {activity.outcome && (
                      <div className="mb-2">
                        <span className="text-xs font-medium text-muted-foreground">Outcome:</span>
                        <p className="text-sm">{activity.outcome}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      {activity.scheduled_at && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {activity.completed_at ? 'Completed' : 'Scheduled'}: {new Date(activity.scheduled_at).toLocaleDateString()}
                        </span>
                      )}
                      {activity.duration_minutes && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Duration: {activity.duration_minutes} minutes
                        </span>
                      )}
                      {activity.assigned_to && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Assigned to user
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Calendar className="h-4 w-4" />
                    </Button>
                    {!activity.completed_at && (
                      <Button size="sm" variant="outline">
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};