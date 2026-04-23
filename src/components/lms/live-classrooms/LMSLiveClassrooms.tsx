import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Video, 
  Calendar, 
  Users, 
  Clock, 
  Mic, 
  Monitor as Screen, 
  Plus,
  Settings,
  Play,
  MessageSquare,
  Monitor
} from 'lucide-react';

export const LMSLiveClassrooms: React.FC = () => {
  const [sessions] = useState([
    {
      id: '1',
      title: 'React Advanced Patterns Workshop',
      instructor: 'Sarah Johnson',
      scheduledTime: '2024-01-20 14:00',
      duration: 120,
      attendees: 24,
      maxAttendees: 30,
      status: 'scheduled',
      platform: 'zoom'
    },
    {
      id: '2',
      title: 'JavaScript Async/Await Deep Dive',
      instructor: 'Mike Chen',
      scheduledTime: '2024-01-18 10:00',
      duration: 90,
      attendees: 18,
      maxAttendees: 25,
      status: 'live',
      platform: 'jitsi'
    }
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Live Virtual Classrooms</h2>
          <p className="text-muted-foreground">
            Host interactive live sessions with screen sharing and breakout rooms
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Schedule Session
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Next: Today 2:00 PM</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Live Now</CardTitle>
            <Video className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">18 participants</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Attendees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <p className="text-xs text-muted-foreground">Across all sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Session Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="sessions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sessions">Live Sessions</TabsTrigger>
          <TabsTrigger value="recordings">Recordings</TabsTrigger>
          <TabsTrigger value="rooms">Breakout Rooms</TabsTrigger>
          <TabsTrigger value="settings">Platform Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="space-y-6">
          <div className="grid gap-6">
            {sessions.map((session) => (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {session.title}
                        <Badge 
                          variant={session.status === 'live' ? 'destructive' : 'default'}
                          className={session.status === 'live' ? 'animate-pulse' : ''}
                        >
                          {session.status === 'live' ? '🔴 LIVE' : 'Scheduled'}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Instructor: {session.instructor}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {session.status === 'live' ? (
                        <Button className="gap-2">
                          <Play className="h-4 w-4" />
                          Join Session
                        </Button>
                      ) : (
                        <>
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
                      <span>{new Date(session.scheduledTime).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{session.duration} minutes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{session.attendees}/{session.maxAttendees}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4 text-muted-foreground" />
                      <span className="capitalize">{session.platform}</span>
                    </div>
                  </div>
                  
                  {session.status === 'live' && (
                    <div className="mt-4 p-4 bg-red-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                            <span className="text-sm font-medium">Live Session Active</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Video className="h-4 w-4" />
                              Camera: On
                            </span>
                            <span className="flex items-center gap-1">
                              <Mic className="h-4 w-4" />
                              Mic: On
                            </span>
                            <span className="flex items-center gap-1">
                              <Screen className="h-4 w-4" />
                              Sharing
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Users className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recordings">
          <Card>
            <CardHeader>
              <CardTitle>Session Recordings</CardTitle>
              <CardDescription>
                Automatically recorded sessions available for replay
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Session Recordings</h3>
                <p className="text-muted-foreground mb-4">
                  All live sessions are automatically recorded and made available
                </p>
                <Button>Browse Recordings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rooms">
          <Card>
            <CardHeader>
              <CardTitle>Breakout Rooms</CardTitle>
              <CardDescription>
                Manage small group discussions and activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Breakout Room Management</h3>
                <p className="text-muted-foreground mb-4">
                  Create and manage breakout rooms for collaborative learning
                </p>
                <Button>Configure Rooms</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Platform Integration</CardTitle>
              <CardDescription>
                Configure Zoom, Jitsi, and other video platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Platform Settings</h3>
                <p className="text-muted-foreground mb-4">
                  Connect and configure your preferred video platforms
                </p>
                <Button>Manage Integrations</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};