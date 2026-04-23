import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  MessageCircle, 
  Video, 
  Phone, 
  Share2, 
  Clock, 
  Users,
  Send,
  Paperclip,
  MoreHorizontal,
  Bell,
  Eye,
  CheckCircle,
  AlertCircle,
  Star,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  type: 'text' | 'system' | 'attachment' | 'note';
  isOwn: boolean;
  reactions?: { emoji: string; users: string[] }[];
}

interface Collaborator {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  avatar?: string;
  isTyping?: boolean;
}

interface TicketActivity {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'status_change' | 'assignment' | 'note' | 'escalation' | 'resolution';
}

export const RealTimeCollaboration: React.FC = () => {
  const [message, setMessage] = useState('');
  const [activeCollaborators] = useState<Collaborator[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      role: 'Senior Agent',
      status: 'online',
      isTyping: false
    },
    {
      id: '2',
      name: 'Mike Wilson',
      role: 'Technical Specialist',
      status: 'online',
      isTyping: false
    },
    {
      id: '3',
      name: 'Lisa Chen',
      role: 'Team Lead',
      status: 'away',
      isTyping: false
    },
    {
      id: '4',
      name: 'Alex Rodriguez',
      role: 'Customer Success',
      status: 'busy',
      isTyping: true
    }
  ]);

  const [messages] = useState<Message[]>([
    {
      id: '1',
      sender: 'System',
      content: 'Ticket TKT-001 has been assigned to Sarah Johnson',
      timestamp: '10:30 AM',
      type: 'system',
      isOwn: false
    },
    {
      id: '2',
      sender: 'Sarah Johnson',
      content: 'I\'ve reviewed the virtual office setup request. The customer needs documentation for state registration. I\'ll handle the verification process.',
      timestamp: '10:32 AM',
      type: 'text',
      isOwn: false,
      reactions: [{ emoji: '👍', users: ['Mike Wilson', 'Lisa Chen'] }]
    },
    {
      id: '3',
      sender: 'Mike Wilson',
      content: 'I can assist with the technical verification if needed. We have similar cases documented in the knowledge base.',
      timestamp: '10:35 AM',
      type: 'text',
      isOwn: false
    },
    {
      id: '4',
      sender: 'You',
      content: 'Perfect! @Sarah, please coordinate with the customer for document submission. @Mike, can you share the relevant KB articles?',
      timestamp: '10:37 AM',
      type: 'text',
      isOwn: true
    },
    {
      id: '5',
      sender: 'Lisa Chen',
      content: 'Added internal note: Customer is enterprise tier - prioritize for same-day resolution',
      timestamp: '10:40 AM',
      type: 'note',
      isOwn: false
    }
  ]);

  const [activities] = useState<TicketActivity[]>([
    {
      id: '1',
      action: 'Ticket created by AI routing system',
      user: 'System',
      timestamp: '10:28 AM',
      type: 'status_change'
    },
    {
      id: '2',
      action: 'Assigned to Sarah Johnson (Virtual Office Expert)',
      user: 'System',
      timestamp: '10:30 AM',
      type: 'assignment'
    },
    {
      id: '3',
      action: 'Priority escalated to High (Enterprise Customer)',
      user: 'Lisa Chen',
      timestamp: '10:40 AM',
      type: 'escalation'
    },
    {
      id: '4',
      action: 'Internal note added regarding enterprise SLA',
      user: 'Lisa Chen',
      timestamp: '10:40 AM',
      type: 'note'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-500';
      case 'away':
        return 'bg-yellow-500';
      case 'busy':
        return 'bg-red-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'status_change':
        return <AlertCircle className="h-4 w-4 text-blue-600" />;
      case 'assignment':
        return <Users className="h-4 w-4 text-green-600" />;
      case 'escalation':
        return <Zap className="h-4 w-4 text-orange-600" />;
      case 'note':
        return <MessageCircle className="h-4 w-4 text-purple-600" />;
      case 'resolution':
        return <CheckCircle className="h-4 w-4 text-emerald-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      // Handle message sending logic here
      setMessage('');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Collaboration Panel */}
      <div className="lg:col-span-2 space-y-6">
        {/* Active Collaborators */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Active Collaborators
              <Badge variant="secondary" className="ml-auto">
                {activeCollaborators.filter(c => c.status === 'online').length} online
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 flex-wrap">
              {activeCollaborators.map((collaborator) => (
                <div key={collaborator.id} className="flex items-center gap-2 p-2 rounded-lg bg-background border">
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {collaborator.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      'absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white',
                      getStatusColor(collaborator.status)
                    )} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-sm">{collaborator.name}</div>
                    <div className="text-xs text-muted-foreground">{collaborator.role}</div>
                  </div>
                  {collaborator.isTyping && (
                    <div className="text-xs text-blue-600 animate-pulse">typing...</div>
                  )}
                </div>
              ))}
            </div>
            
            {/* Quick Actions */}
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4 mr-2" />
                Start Video Call
              </Button>
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4 mr-2" />
                Conference Call
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share Screen
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Chat */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-green-600" />
                Team Collaboration - Ticket TKT-001
              </span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">
                  <Bell className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Messages */}
            <div className="h-64 overflow-y-auto space-y-3 p-3 border rounded-lg bg-background/50">
              {messages.map((msg) => (
                <div key={msg.id} className={cn(
                  'flex gap-2',
                  msg.isOwn ? 'justify-end' : 'justify-start'
                )}>
                  {!msg.isOwn && (
                    <Avatar className="h-6 w-6 mt-1">
                      <AvatarFallback className="text-xs">
                        {msg.sender.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className={cn(
                    'max-w-xs lg:max-w-md px-3 py-2 rounded-lg',
                    msg.isOwn 
                      ? 'bg-blue-600 text-white' 
                      : msg.type === 'system' 
                        ? 'bg-gray-100 text-gray-600 text-center text-sm italic'
                        : msg.type === 'note'
                          ? 'bg-purple-50 border border-purple-200 text-purple-800'
                          : 'bg-background border'
                  )}>
                    {!msg.isOwn && msg.type !== 'system' && (
                      <div className="text-xs font-medium mb-1 text-muted-foreground">
                        {msg.sender}
                      </div>
                    )}
                    <div className="text-sm">{msg.content}</div>
                    <div className={cn(
                      'text-xs mt-1',
                      msg.isOwn ? 'text-blue-100' : 'text-muted-foreground'
                    )}>
                      {msg.timestamp}
                    </div>
                    
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {msg.reactions.map((reaction, index) => (
                          <Badge key={index} variant="secondary" className="text-xs px-1 py-0">
                            {reaction.emoji} {reaction.users.length}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button variant="ghost" size="sm">
                <Paperclip className="h-4 w-4" />
              </Button>
              <Button onClick={handleSendMessage} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activities.map((activity) => (
                <div key={activity.id} className="flex gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{activity.action}</div>
                    <div className="text-xs text-muted-foreground">
                      by {activity.user} • {activity.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Star className="h-4 w-4 mr-2" />
              Escalate to Manager
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              Add Collaborator
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <Eye className="h-4 w-4 mr-2" />
              Customer View
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark Resolved
            </Button>
          </CardContent>
        </Card>

        {/* Collaboration Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Collaboration Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Response Time</span>
              <span className="font-medium">1.2h avg</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Team Messages</span>
              <span className="font-medium">47 today</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Handoffs</span>
              <span className="font-medium">3 this week</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Resolution Rate</span>
              <span className="font-medium text-green-600">96%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};