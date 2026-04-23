import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { 
  Plus, Search, Filter, Phone, Mail, Calendar as CalendarIcon, 
  Clock, User, Building, CheckCircle, AlertCircle, XCircle,
  Video, MessageSquare, FileText, Target, MoreHorizontal
} from 'lucide-react';
import { Activity } from '../types';
import { useSalesforceData } from '../hooks/useSalesforceData';

interface SalesActivitiesProps {
  activities?: Activity[];
  onCreateActivity?: (activity: Partial<Activity>) => void;
  onUpdateActivity?: (id: string, updates: Partial<Activity>) => void;
  onCompleteActivity?: (id: string, outcome?: string) => void;
}

const SalesActivities: React.FC<SalesActivitiesProps> = ({
  activities: propActivities = [],
  onCreateActivity,
  onUpdateActivity,
  onCompleteActivity
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('today');

  // Use real data from the database
  const { activities: dbActivities, isLoadingActivities } = useSalesforceData();
  
  // Use database data if available, otherwise use props
  const currentActivities = dbActivities.length > 0 ? dbActivities : propActivities;

  const getActivityIcon = (type: string) => {
    const icons = {
      call: Phone,
      email: Mail,
      meeting: Video,
      task: CheckCircle,
      note: MessageSquare,
      demo: Video,
      proposal: FileText
    };
    const Icon = icons[type as keyof typeof icons] || Target;
    return <Icon className="h-4 w-4" />;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      planned: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'text-red-600',
      medium: 'text-yellow-600',
      low: 'text-green-600'
    };
    return colors[priority as keyof typeof colors] || 'text-gray-600';
  };

  const getPriorityIcon = (priority: string) => {
    if (priority === 'high') return <AlertCircle className="h-3 w-3" />;
    if (priority === 'medium') return <Clock className="h-3 w-3" />;
    return <CheckCircle className="h-3 w-3" />;
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'completed') return false;
    return new Date(dueDate) < new Date();
  };

  const filterActivitiesByTab = (activities: Activity[], tab: string) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    switch (tab) {
      case 'today':
        return activities.filter(activity => {
          const dueDate = new Date(activity.dueDate || '');
          return dueDate >= today && dueDate < tomorrow;
        });
      case 'upcoming':
        return activities.filter(activity => {
          const dueDate = new Date(activity.dueDate || '');
          return dueDate >= tomorrow && dueDate <= weekFromNow;
        });
      case 'overdue':
        return activities.filter(activity => 
          isOverdue(activity.dueDate || '', activity.status)
        );
      case 'completed':
        return activities.filter(activity => activity.status === 'completed');
      default:
        return activities;
    }
  };

  const filteredActivities = filterActivitiesByTab(currentActivities, activeTab).filter(activity => {
    const matchesSearch = 
      activity.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || activity.type === filterType;
    const matchesStatus = filterStatus === 'all' || activity.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const activityStats = {
    total: currentActivities.length,
    today: filterActivitiesByTab(currentActivities, 'today').length,
    overdue: filterActivitiesByTab(currentActivities, 'overdue').length,
    completed: filterActivitiesByTab(currentActivities, 'completed').length
  };

  return (
    <div className="space-y-6">
      {/* Activity Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Activities</p>
                <p className="text-2xl font-bold">{activityStats.total}</p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Due Today</p>
                <p className="text-2xl font-bold text-orange-600">{activityStats.today}</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{activityStats.overdue}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{activityStats.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Sales Activities
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full sm:w-32">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="call">Calls</SelectItem>
                  <SelectItem value="email">Emails</SelectItem>
                  <SelectItem value="meeting">Meetings</SelectItem>
                  <SelectItem value="task">Tasks</SelectItem>
                </SelectContent>
              </Select>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Activity
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Activity</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">Activity creation form would be implemented here...</p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Activity Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="today">Today ({activityStats.today})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="overdue">Overdue ({activityStats.overdue})</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <Card>
            <CardContent className="p-0">
              <div className="space-y-0">
                {filteredActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className={`border-b last:border-b-0 p-4 hover:bg-muted/50 transition-colors cursor-pointer ${
                      isOverdue(activity.dueDate || '', activity.status) ? 'border-l-4 border-l-red-500' : ''
                    }`}
                    onClick={() => setSelectedActivity(activity)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="flex items-center gap-2 mt-1">
                          {getActivityIcon(activity.type)}
                          <div className={`flex items-center gap-1 ${getPriorityColor(activity.priority)}`}>
                            {getPriorityIcon(activity.priority)}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium truncate">{activity.subject}</h4>
                            <Badge className={getStatusColor(activity.status)}>
                              {activity.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {activity.description}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {activity.ownerId}
                            </span>
                            <span className="flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {activity.relatedTo.type}: {activity.relatedTo.id}
                            </span>
                            {activity.duration && (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {activity.duration}m
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`text-sm font-medium ${
                            isOverdue(activity.dueDate || '', activity.status) ? 'text-red-600' : ''
                          }`}>
                            {activity.dueDate ? new Date(activity.dueDate).toLocaleDateString() : 'No due date'}
                          </p>
                          {activity.dueDate && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(activity.dueDate).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex gap-2">
                          {activity.status === 'planned' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                onCompleteActivity?.(activity.id);
                              }}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Complete
                            </Button>
                          )}
                          <Button size="sm" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    {activity.outcome && (
                      <div className="mt-3 p-2 bg-green-50 rounded-md">
                        <p className="text-sm text-green-800">
                          <strong>Outcome:</strong> {activity.outcome}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                
                {filteredActivities.length === 0 && (
                  <div className="text-center py-8">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No activities found for this time period</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Activity Detail Dialog */}
      <Dialog open={!!selectedActivity} onOpenChange={() => setSelectedActivity(null)}>
        <DialogContent className="max-w-3xl">
          {selectedActivity && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  {getActivityIcon(selectedActivity.type)}
                  <div>
                    <p>{selectedActivity.subject}</p>
                    <p className="text-sm font-normal text-muted-foreground">
                      {selectedActivity.type} • {selectedActivity.relatedTo.type}: {selectedActivity.relatedTo.id}
                    </p>
                  </div>
                  <Badge className={getStatusColor(selectedActivity.status)}>
                    {selectedActivity.status}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Description</p>
                  <p className="text-sm text-muted-foreground">{selectedActivity.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium">Priority</p>
                    <div className={`flex items-center gap-1 ${getPriorityColor(selectedActivity.priority)}`}>
                      {getPriorityIcon(selectedActivity.priority)}
                      <span className="text-sm capitalize">{selectedActivity.priority}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Due Date</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedActivity.dueDate ? 
                        new Date(selectedActivity.dueDate).toLocaleString() : 
                        'No due date'
                      }
                    </p>
                  </div>
                  {selectedActivity.duration && (
                    <div>
                      <p className="text-sm font-medium">Duration</p>
                      <p className="text-sm text-muted-foreground">{selectedActivity.duration} minutes</p>
                    </div>
                  )}
                </div>
                
                {selectedActivity.outcome && (
                  <div>
                    <p className="text-sm font-medium mb-2">Outcome</p>
                    <div className="p-3 bg-green-50 rounded-md">
                      <p className="text-sm text-green-800">{selectedActivity.outcome}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button>Edit Activity</Button>
                  {selectedActivity.status === 'planned' && (
                    <Button variant="outline">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}
                  <Button variant="outline">Add Note</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesActivities;