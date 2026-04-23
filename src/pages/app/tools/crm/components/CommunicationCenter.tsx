import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, 
  Phone, 
  MessageSquare, 
  Send, 
  Video,
  Calendar,
  FileText,
  Paperclip,
  Search,
  Filter,
  Star,
  Clock,
  CheckCircle,
  User,
  Users,
  Plus
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const CommunicationCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('inbox');
  const [newMessage, setNewMessage] = useState('');

  // Mock communication data
  const communications = [
    {
      id: '1',
      type: 'email',
      subject: 'Follow-up on Enterprise Software Demo',
      contact: {
        name: 'Sarah Johnson',
        email: 'sarah@techcorp.com',
        avatar: null,
        company: 'TechCorp Solutions'
      },
      message: 'Thank you for the comprehensive demo yesterday. Our team is very impressed with the features...',
      timestamp: '2024-01-15 14:30',
      status: 'unread',
      priority: 'high',
      tags: ['follow-up', 'demo', 'enterprise']
    },
    {
      id: '2',
      type: 'call',
      subject: 'Discovery Call - Cloud Migration',
      contact: {
        name: 'Michael Chen',
        email: 'michael@startup.io',
        avatar: null,
        company: 'Startup Innovation'
      },
      message: 'Had a great 45-minute call discussing their cloud migration needs and timeline...',
      timestamp: '2024-01-15 11:00',
      status: 'completed',
      priority: 'medium',
      tags: ['discovery', 'cloud', 'migration']
    },
    {
      id: '3',
      type: 'meeting',
      subject: 'Proposal Presentation Scheduled',
      contact: {
        name: 'Emily Rodriguez',
        email: 'emily@globalfinance.com',
        avatar: null,
        company: 'Global Finance Inc'
      },
      message: 'Scheduled for next Tuesday at 2 PM to present our financial analytics solution...',
      timestamp: '2024-01-14 16:45',
      status: 'scheduled',
      priority: 'high',
      tags: ['proposal', 'presentation', 'scheduled']
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'call': return <Phone className="h-4 w-4" />;
      case 'meeting': return <Video className="h-4 w-4" />;
      case 'message': return <MessageSquare className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return <Badge variant="destructive" className="text-xs">Unread</Badge>;
      case 'completed':
        return <Badge variant="default" className="text-xs">Completed</Badge>;
      case 'scheduled':
        return <Badge variant="secondary" className="text-xs">Scheduled</Badge>;
      default:
        return null;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Communication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Unread Messages</p>
                <p className="text-2xl font-bold">23</p>
                <p className="text-xs text-destructive">Needs attention</p>
              </div>
              <Mail className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Calls Today</p>
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-success">+3 from yesterday</p>
              </div>
              <Phone className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Meetings This Week</p>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-warning">3 pending confirmation</p>
              </div>
              <Video className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
                <p className="text-2xl font-bold">89%</p>
                <p className="text-xs text-success">+5% this month</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communication Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="inbox" className="gap-2">
              <Mail className="h-4 w-4" />
              Inbox
            </TabsTrigger>
            <TabsTrigger value="compose" className="gap-2">
              <Send className="h-4 w-4" />
              Compose
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="gap-2">
              <Calendar className="h-4 w-4" />
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2">
              <FileText className="h-4 w-4" />
              Templates
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search communications..." className="pl-10 w-64" />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="inbox" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Communication Inbox</CardTitle>
              <CardDescription>
                All your customer communications in one place
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {communications.map((comm) => (
                  <div key={comm.id} className={`p-4 border-l-4 rounded-lg hover:bg-accent/50 transition-colors ${getPriorityColor(comm.priority)}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getTypeIcon(comm.type)}
                        </div>
                        
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{comm.subject}</h3>
                            {getStatusBadge(comm.status)}
                            {comm.priority === 'high' && <Star className="h-4 w-4 text-yellow-500" />}
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={comm.contact.avatar || ''} />
                                <AvatarFallback className="text-xs">
                                  {comm.contact.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <span>{comm.contact.name}</span>
                            </div>
                            <span>{comm.contact.company}</span>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {comm.timestamp}
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground">{comm.message}</p>
                          
                          <div className="flex items-center gap-1">
                            {comm.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          Reply
                        </Button>
                        <Button variant="outline" size="sm">
                          Forward
                        </Button>
                        <Button size="sm">
                          Mark as Done
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compose" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compose Message</CardTitle>
              <CardDescription>
                Send emails, schedule calls, or create tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Communication Type</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </div>
                      </SelectItem>
                      <SelectItem value="call">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Schedule Call
                        </div>
                      </SelectItem>
                      <SelectItem value="meeting">
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4" />
                          Schedule Meeting
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Recipients</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select contacts" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sarah">Sarah Johnson - TechCorp</SelectItem>
                      <SelectItem value="michael">Michael Chen - Startup Innovation</SelectItem>
                      <SelectItem value="emily">Emily Rodriguez - Global Finance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input placeholder="Enter subject..." />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea 
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Paperclip className="h-4 w-4" />
                    Attach File
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2">
                    <FileText className="h-4 w-4" />
                    Use Template
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline">Save as Draft</Button>
                  <Button className="gap-2">
                    <Send className="h-4 w-4" />
                    Send
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Communications</CardTitle>
              <CardDescription>
                Upcoming calls, meetings, and follow-ups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Scheduled Communications</h3>
                <p className="text-muted-foreground mb-4">
                  Schedule calls, meetings, and follow-ups to stay on top of your communications
                </p>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Schedule Communication
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Communication Templates</CardTitle>
              <CardDescription>
                Pre-built templates for common communications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Follow-up Email', type: 'email', category: 'follow-up' },
                  { name: 'Proposal Introduction', type: 'email', category: 'proposal' },
                  { name: 'Meeting Confirmation', type: 'email', category: 'meeting' },
                  { name: 'Thank You Note', type: 'email', category: 'thank-you' },
                  { name: 'Contract Discussion', type: 'call', category: 'negotiation' },
                  { name: 'Demo Follow-up', type: 'email', category: 'demo' }
                ].map((template) => (
                  <Card key={template.name} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium">{template.name}</h3>
                        {getTypeIcon(template.type)}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {template.category}
                      </Badge>
                      <div className="mt-3">
                        <Button size="sm" variant="outline" className="w-full">
                          Use Template
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunicationCenter;