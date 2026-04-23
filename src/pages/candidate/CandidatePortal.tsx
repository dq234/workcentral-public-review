import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Briefcase, Calendar, User, FileText, Clock, MapPin } from 'lucide-react';

export default function CandidatePortal() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Candidate Portal</h1>
            <p className="text-muted-foreground">Track your applications and interview schedule</p>
          </div>
          <Button variant="outline">
            <User className="h-4 w-4 mr-2" />
            Profile Settings
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Applications</p>
                  <div className="text-2xl font-bold">5</div>
                  <p className="text-xs text-muted-foreground">2 this week</p>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Interviews</p>
                  <div className="text-2xl font-bold">2</div>
                  <p className="text-xs text-muted-foreground">1 upcoming</p>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">In Review</p>
                  <div className="text-2xl font-bold">3</div>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                  <div className="text-2xl font-bold">40%</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="applications">My Applications</TabsTrigger>
            <TabsTrigger value="interviews">Interviews</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="space-y-6">
            <div className="grid gap-4">
              {[
                {
                  company: 'TechCorp Inc.',
                  position: 'Senior Frontend Developer',
                  location: 'San Francisco, CA',
                  status: 'in_review',
                  appliedDate: '2024-01-15',
                  salary: '$120k - $140k'
                },
                {
                  company: 'StartupXYZ',
                  position: 'Full Stack Engineer',
                  location: 'Remote',
                  status: 'interview_scheduled',
                  appliedDate: '2024-01-12',
                  salary: '$90k - $110k'
                },
                {
                  company: 'BigTech Solutions',
                  position: 'React Developer',
                  location: 'New York, NY',
                  status: 'rejected',
                  appliedDate: '2024-01-08',
                  salary: '$100k - $120k'
                }
              ].map((application, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{application.position}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <span>{application.company}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {application.location}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge 
                        variant={
                          application.status === 'interview_scheduled' ? 'default' :
                          application.status === 'in_review' ? 'secondary' :
                          'destructive'
                        }
                      >
                        {application.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Applied: {new Date(application.appliedDate).toLocaleDateString()}
                      </div>
                      <div className="text-sm font-medium">
                        {application.salary}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="interviews" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Interviews</CardTitle>
                <CardDescription>Your scheduled interview sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">Full Stack Engineer - StartupXYZ</h4>
                      <p className="text-sm text-muted-foreground">Video call with Sarah Johnson</p>
                      <p className="text-sm text-muted-foreground">Tomorrow, 2:00 PM - 3:00 PM</p>
                    </div>
                    <Button size="sm">Join Call</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Management</CardTitle>
                <CardDescription>Update your professional information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">First Name</label>
                      <div className="text-sm text-muted-foreground">John</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Last Name</label>
                      <div className="text-sm text-muted-foreground">Doe</div>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <div className="text-sm text-muted-foreground">john.doe@example.com</div>
                  </div>
                  <Button>Edit Profile</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="opportunities" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recommended Opportunities</CardTitle>
                <CardDescription>Jobs that match your profile and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">No new opportunities at the moment. Check back later!</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}