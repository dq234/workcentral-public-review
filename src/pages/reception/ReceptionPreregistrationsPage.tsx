import React from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Users, Mail, Plus } from 'lucide-react';

const ReceptionPreregistrationsPage: React.FC = () => {
  // Mock data for pre-registered visitors
  const preregistrations = [
    {
      id: 1,
      visitor_name: 'Sarah Johnson',
      company: 'TechCorp Solutions',
      host_name: 'David Wilson',
      scheduled_time: '2024-01-15T10:00:00',
      purpose: 'Client Meeting',
      status: 'confirmed'
    },
    {
      id: 2,
      visitor_name: 'Michael Chen',
      company: 'Innovation Labs',
      host_name: 'Lisa Park',
      scheduled_time: '2024-01-15T14:30:00',
      purpose: 'Product Demo',
      status: 'pending'
    }
  ];

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Pre-registrations</h1>
            <p className="text-muted-foreground">Manage scheduled visitor appointments</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Send Reminders
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Pre-registration
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today's Appointments</p>
                  <p className="text-2xl font-bold">{preregistrations.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Upcoming</p>
                  <p className="text-2xl font-bold">5</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold">{preregistrations.filter(p => p.status === 'confirmed').length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Scheduled Appointments</CardTitle>
            <CardDescription>Upcoming visitor pre-registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {preregistrations.map((registration) => (
                <div key={registration.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-sm font-medium">
                        {new Date(registration.scheduled_time).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(registration.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">{registration.visitor_name}</p>
                      <p className="text-sm text-muted-foreground">{registration.company}</p>
                      <p className="text-xs text-muted-foreground">Meeting with: {registration.host_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{registration.purpose}</p>
                      <Badge variant={registration.status === 'confirmed' ? 'default' : 'secondary'}>
                        {registration.status}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionPreregistrationsPage;