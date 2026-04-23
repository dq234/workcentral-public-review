import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Users, 
  Video, 
  Clock, 
  Plus, 
  Settings,
  Play,
  Eye,
  BarChart3,
  Mail,
  MessageSquare
} from 'lucide-react';

export const MarketingWebinars: React.FC = () => {
  const [webinars] = useState([
    {
      id: '1',
      title: 'Product Demo: New Features Walkthrough',
      status: 'scheduled',
      date: '2024-01-25',
      time: '14:00',
      duration: 60,
      registered: 89,
      capacity: 100,
      presenter: 'Sarah Johnson'
    },
    {
      id: '2',
      title: 'Customer Success Stories & Best Practices',
      status: 'live',
      date: '2024-01-22',
      time: '15:00', 
      duration: 45,
      registered: 67,
      capacity: 75,
      presenter: 'Mike Chen'
    }
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Webinars & Events</h2>
          <p className="text-muted-foreground">
            Host engaging webinars with registration management and analytics
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Schedule Webinar
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Next: Tomorrow 2:00 PM</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">734</div>
            <p className="text-xs text-muted-foreground">+156 this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lead Generation</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground">New qualified leads</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="events" className="space-y-6">
        <TabsList>
          <TabsTrigger value="events">Webinars</TabsTrigger>
          <TabsTrigger value="registration">Registration</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-6">
          <div className="grid gap-6">
            {webinars.map((webinar) => (
              <Card key={webinar.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {webinar.title}
                        <Badge 
                          variant={webinar.status === 'live' ? 'destructive' : 'default'}
                          className={webinar.status === 'live' ? 'animate-pulse' : ''}
                        >
                          {webinar.status === 'live' ? '🔴 LIVE' : 'Scheduled'}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Presenter: {webinar.presenter}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {webinar.status === 'live' ? (
                        <Button className="gap-2">
                          <Play className="h-4 w-4" />
                          Join Live
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">Edit</Button>
                          <Button size="sm">Start Early</Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(webinar.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{webinar.time} ({webinar.duration}m)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{webinar.registered}/{webinar.capacity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      <span>{Math.round((webinar.registered / webinar.capacity) * 100)}% filled</span>
                    </div>
                  </div>
                  
                  {webinar.status === 'live' && (
                    <div className="mt-4 p-4 bg-red-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-red-900">Webinar Live</h4>
                          <p className="text-sm text-red-700">{webinar.registered} attendees joined</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">View Analytics</Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="registration">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Registration Forms</CardTitle>
                <CardDescription>
                  Customize registration experience and fields
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Custom Fields</span>
                    <Badge>5 active</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Required Fields</span>
                    <span className="text-sm text-muted-foreground">Name, Email, Company</span>
                  </div>
                  <Button className="w-full">Customize Form</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email Automation</CardTitle>
                <CardDescription>
                  Automated confirmation and reminder emails
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Confirmation Email</span>
                    <Badge variant="outline">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Reminder Emails</span>
                    <span className="text-sm text-muted-foreground">24h, 1h before</span>
                  </div>
                  <Button className="w-full">
                    <Mail className="h-4 w-4 mr-2" />
                    Email Templates
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Landing Pages</CardTitle>
                <CardDescription>
                  Custom registration and thank you pages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Registration Page</span>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Thank You Page</span>
                    <Button variant="outline" size="sm">Edit</Button>
                  </div>
                  <Button className="w-full">Preview Pages</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Capacity Management</CardTitle>
                <CardDescription>
                  Waitlists and overflow handling
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Max Capacity</span>
                    <span className="font-medium">100 attendees</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Waitlist</span>
                    <Badge>12 waiting</Badge>
                  </div>
                  <Button className="w-full">Manage Capacity</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Webinar Analytics</CardTitle>
              <CardDescription>
                Track attendance, engagement, and conversion metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Event Analytics</h3>
                <p className="text-muted-foreground mb-4">
                  Comprehensive analytics for all your webinars and events
                </p>
                <Button>View Analytics Dashboard</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Webinar Platform Settings</CardTitle>
              <CardDescription>
                Configure integrations and global webinar settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Platform Configuration</h3>
                <p className="text-muted-foreground mb-4">
                  Connect video platforms and configure webinar defaults
                </p>
                <Button>Platform Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};