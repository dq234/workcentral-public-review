import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  Phone, 
  Video, 
  Coffee,
  Plus,
  Filter,
  Search,
  MapPin,
  Bell,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';

const ActivityScheduler: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [activeView, setActiveView] = useState('calendar');

  // Mock activity data
  const activities = [
    {
      id: '1',
      title: 'Product Demo - TechCorp Solutions',
      type: 'meeting',
      date: '2024-01-15',
      time: '10:00 AM',
      duration: '1 hour',
      status: 'confirmed',
      attendees: [
        { name: 'Sarah Johnson', avatar: null, role: 'VP Marketing' },
        { name: 'John Smith', avatar: null, role: 'CTO' }
      ],
      location: 'Virtual - Zoom',
      description: 'Comprehensive product demonstration focusing on enterprise features',
      contact: 'Sarah Johnson',
      company: 'TechCorp Solutions'
    },
    {
      id: '2',
      title: 'Discovery Call - Startup Innovation',
      type: 'call',
      date: '2024-01-15',
      time: '2:00 PM',
      duration: '45 minutes',
      status: 'pending',
      attendees: [
        { name: 'Michael Chen', avatar: null, role: 'CEO' }
      ],
      location: 'Phone Call',
      description: 'Initial discovery call to understand their cloud migration needs',
      contact: 'Michael Chen',
      company: 'Startup Innovation'
    },
    {
      id: '3',
      title: 'Proposal Presentation',
      type: 'meeting',
      date: '2024-01-16',
      time: '2:00 PM',
      duration: '1.5 hours',
      status: 'confirmed',
      attendees: [
        { name: 'Emily Rodriguez', avatar: null, role: 'Director' },
        { name: 'Finance Team', avatar: null, role: 'Stakeholders' }
      ],
      location: 'Global Finance Inc Office',
      description: 'Final proposal presentation for financial analytics suite',
      contact: 'Emily Rodriguez',
      company: 'Global Finance Inc'
    },
    {
      id: '4',
      title: 'Coffee Meeting - Partnership Discussion',
      type: 'coffee',
      date: '2024-01-17',
      time: '11:00 AM',
      duration: '1 hour',
      status: 'tentative',
      attendees: [
        { name: 'David Park', avatar: null, role: 'Founder' }
      ],
      location: 'Starbucks Downtown',
      description: 'Informal discussion about potential partnership opportunities',
      contact: 'David Park',
      company: 'Creative Agency'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'meeting': return <Video className="h-4 w-4" />;
      case 'call': return <Phone className="h-4 w-4" />;
      case 'coffee': return <Coffee className="h-4 w-4" />;
      default: return <CalendarIcon className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'tentative': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-3 w-3" />;
      case 'pending': return <AlertCircle className="h-3 w-3" />;
      case 'cancelled': return <XCircle className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  const todaysActivities = activities.filter(activity => activity.date === '2024-01-15');
  const upcomingActivities = activities.filter(activity => new Date(activity.date) > new Date('2024-01-15'));

  return (
    <div className="space-y-6">
      {/* Activity Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Activities</p>
                <p className="text-2xl font-bold">{todaysActivities.length}</p>
                <p className="text-xs text-muted-foreground">2 confirmed, 1 pending</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-success">+3 from last week</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Meetings</p>
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-muted-foreground">67% of activities</p>
              </div>
              <Video className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-xs text-success">+2% this month</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Tabs */}
      <Tabs value={activeView} onValueChange={setActiveView}>
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="calendar" className="gap-2">
              <CalendarIcon className="h-4 w-4" />
              Calendar
            </TabsTrigger>
            <TabsTrigger value="today" className="gap-2">
              <Clock className="h-4 w-4" />
              Today
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="gap-2">
              <Bell className="h-4 w-4" />
              Upcoming
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search activities..." className="pl-10 w-64" />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Schedule Activity
            </Button>
          </div>
        </div>

        <TabsContent value="calendar" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Selected Date Activities</CardTitle>
                <CardDescription>
                  Activities scheduled for {selectedDate?.toDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {todaysActivities.map((activity) => (
                    <div key={activity.id} className="p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            {getActivityIcon(activity.type)}
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{activity.title}</h3>
                              <Badge variant="outline" className={getStatusColor(activity.status)}>
                                {getStatusIcon(activity.status)}
                                <span className="ml-1 capitalize">{activity.status}</span>
                              </Badge>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {activity.time} ({activity.duration})
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {activity.location}
                              </div>
                            </div>
                            
                            <p className="text-sm text-muted-foreground">{activity.description}</p>
                            
                            <div className="flex items-center gap-2">
                              {activity.attendees.map((attendee, index) => (
                                <div key={index} className="flex items-center gap-1">
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={attendee.avatar || ''} />
                                    <AvatarFallback className="text-xs">
                                      {attendee.name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-xs text-muted-foreground">{attendee.name}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">Edit</Button>
                          <Button size="sm">Join</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="today" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Schedule</CardTitle>
              <CardDescription>
                Your activities for today, January 15th, 2024
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaysActivities.map((activity) => (
                  <div key={activity.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="font-semibold">{activity.time}</p>
                          <p className="text-xs text-muted-foreground">{activity.duration}</p>
                        </div>
                        
                        <div className="h-12 w-px bg-border" />
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getActivityIcon(activity.type)}
                            <h3 className="font-semibold">{activity.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">{activity.contact} • {activity.company}</p>
                          <p className="text-xs text-muted-foreground">{activity.location}</p>
                        </div>
                      </div>

                      <Badge variant="outline" className={getStatusColor(activity.status)}>
                        {getStatusIcon(activity.status)}
                        <span className="ml-1 capitalize">{activity.status}</span>
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Activities</CardTitle>
              <CardDescription>
                Your scheduled activities for the coming days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingActivities.map((activity) => (
                  <div key={activity.id} className="p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getActivityIcon(activity.type)}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{activity.title}</h3>
                            <Badge variant="outline" className={getStatusColor(activity.status)}>
                              {getStatusIcon(activity.status)}
                              <span className="ml-1 capitalize">{activity.status}</span>
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3" />
                              {activity.date}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {activity.time} ({activity.duration})
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {activity.location}
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground">{activity.description}</p>
                          <p className="text-sm font-medium">{activity.contact} • {activity.company}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">Reschedule</Button>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ActivityScheduler;