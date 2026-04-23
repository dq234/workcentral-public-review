import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Mail, 
  MessageCircle, 
  Phone, 
  MessageSquare, 
  Video, 
  Twitter,
  Facebook,
  Instagram,
  User,
  Clock,
  Send,
  Paperclip,
  Smile,
  MoreHorizontal,
  Filter,
  Search,
  Star,
  Archive,
  Forward,
  Tag,
  Volume2,
  Mic,
  MicOff
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChannelMessage {
  id: string;
  channel: 'email' | 'whatsapp' | 'sms' | 'chat' | 'voice' | 'social';
  platform?: 'twitter' | 'facebook' | 'instagram';
  customer: string;
  customerId: string;
  content: string;
  timestamp: string;
  isInbound: boolean;
  status: 'unread' | 'read' | 'replied' | 'pending';
  priority: 'high' | 'normal' | 'low';
  attachments?: string[];
  threadId: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

interface UnifiedThread {
  id: string;
  customer: string;
  customerId: string;
  channels: string[];
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  priority: 'high' | 'normal' | 'low';
  status: 'active' | 'resolved' | 'pending';
  assignedAgent?: string;
  tags: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  totalMessages: number;
}

interface ActiveCall {
  id: string;
  customer: string;
  phoneNumber: string;
  duration: string;
  status: 'ringing' | 'connected' | 'on_hold' | 'recording';
  type: 'inbound' | 'outbound';
}

export const OmnichannelHub: React.FC = () => {
  const [selectedThread, setSelectedThread] = useState<string | null>('thread-001');
  const [activeView, setActiveView] = useState<'unified' | 'channels' | 'calls'>('unified');
  const [messageInput, setMessageInput] = useState('');

  const unifiedThreads: UnifiedThread[] = [
    {
      id: 'thread-001',
      customer: 'Sarah Johnson',
      customerId: 'CUST-5847',
      channels: ['email', 'whatsapp', 'chat'],
      lastMessage: 'Thanks for the quick response! One more question about the billing...',
      lastMessageTime: '2 min ago',
      unreadCount: 2,
      priority: 'high',
      status: 'active',
      assignedAgent: 'Mike Wilson',
      tags: ['billing', 'vip'],
      sentiment: 'positive',
      totalMessages: 12
    },
    {
      id: 'thread-002',
      customer: 'TechCorp Solutions',
      customerId: 'CUST-2934',
      channels: ['email', 'sms', 'voice'],
      lastMessage: 'We need urgent assistance with the virtual office setup',
      lastMessageTime: '15 min ago',
      unreadCount: 1,
      priority: 'high',
      status: 'pending',
      assignedAgent: 'Lisa Chen',
      tags: ['virtual-office', 'enterprise'],
      sentiment: 'negative',
      totalMessages: 8
    },
    {
      id: 'thread-003',
      customer: 'StartupHub Inc',
      customerId: 'CUST-7821',
      channels: ['chat', 'social'],
      lastMessage: 'Great service! Really happy with the setup process.',
      lastMessageTime: '1 hour ago',
      unreadCount: 0,
      priority: 'normal',
      status: 'resolved',
      tags: ['business-setup', 'positive-feedback'],
      sentiment: 'positive',
      totalMessages: 6
    }
  ];

  const channelMessages: ChannelMessage[] = [
    {
      id: 'msg-001',
      channel: 'email',
      customer: 'Sarah Johnson',
      customerId: 'CUST-5847',
      content: 'Hi, I have a question about my virtual office billing. The latest invoice seems higher than expected.',
      timestamp: '10:30 AM',
      isInbound: true,
      status: 'read',
      priority: 'normal',
      threadId: 'thread-001',
      sentiment: 'neutral'
    },
    {
      id: 'msg-002',
      channel: 'whatsapp',
      customer: 'Sarah Johnson',
      customerId: 'CUST-5847',
      content: 'Also, can you help me understand the additional services charges?',
      timestamp: '10:45 AM',
      isInbound: true,
      status: 'unread',
      priority: 'normal',
      threadId: 'thread-001',
      sentiment: 'neutral'
    },
    {
      id: 'msg-003',
      channel: 'chat',
      customer: 'Sarah Johnson',
      customerId: 'CUST-5847',
      content: 'Thanks for the quick response! One more question about the billing...',
      timestamp: '2 min ago',
      isInbound: true,
      status: 'unread',
      priority: 'high',
      threadId: 'thread-001',
      sentiment: 'positive'
    }
  ];

  const activeCalls: ActiveCall[] = [
    {
      id: 'call-001',
      customer: 'Enterprise Global',
      phoneNumber: '+1 (555) 123-4567',
      duration: '05:23',
      status: 'connected',
      type: 'inbound'
    },
    {
      id: 'call-002',
      customer: 'TechStart LLC',
      phoneNumber: '+1 (555) 987-6543',
      duration: '02:15',
      status: 'on_hold',
      type: 'outbound'
    }
  ];

  const getChannelIcon = (channel: string, platform?: string) => {
    switch (channel) {
      case 'email':
        return <Mail className="h-4 w-4 text-blue-600" />;
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4 text-green-600" />;
      case 'sms':
        return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case 'chat':
        return <MessageCircle className="h-4 w-4 text-orange-600" />;
      case 'voice':
        return <Phone className="h-4 w-4 text-red-600" />;
      case 'video':
        return <Video className="h-4 w-4 text-indigo-600" />;
      case 'social':
        if (platform === 'twitter') return <Twitter className="h-4 w-4 text-blue-400" />;
        if (platform === 'facebook') return <Facebook className="h-4 w-4 text-blue-700" />;
        if (platform === 'instagram') return <Instagram className="h-4 w-4 text-pink-600" />;
        return <MessageSquare className="h-4 w-4 text-gray-600" />;
      default:
        return <MessageCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'normal':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-emerald-600';
      case 'negative':
        return 'text-red-600';
      case 'neutral':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getCallStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'ringing':
        return 'bg-blue-100 text-blue-800 animate-pulse';
      case 'on_hold':
        return 'bg-orange-100 text-orange-800';
      case 'recording':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderUnifiedView = () => (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Thread List */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Unified Conversations</CardTitle>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm">
                  <Search className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-1">
              {unifiedThreads.map((thread) => (
                <div
                  key={thread.id}
                  className={cn(
                    'p-3 hover:bg-accent cursor-pointer transition-colors border-l-4',
                    selectedThread === thread.id ? 'bg-accent border-l-primary' : 'border-l-transparent'
                  )}
                  onClick={() => setSelectedThread(thread.id)}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm">{thread.customer}</h4>
                        {thread.unreadCount > 0 && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0">
                            {thread.unreadCount}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">{thread.lastMessageTime}</span>
                    </div>
                    
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {thread.lastMessage}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {thread.channels.map((channel, index) => (
                          <div key={index} className="p-1 rounded">
                            {getChannelIcon(channel)}
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge className={getPriorityColor(thread.priority)} variant="outline">
                          {thread.priority}
                        </Badge>
                        <div className={cn('text-xs', getSentimentColor(thread.sentiment))}>
                          ●
                        </div>
                      </div>
                    </div>
                    
                    {thread.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {thread.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs px-1">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversation View */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>SJ</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-base">Sarah Johnson</CardTitle>
                  <p className="text-xs text-muted-foreground">#CUST-5847 • Enterprise</p>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Star className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Messages */}
            <div className="h-96 overflow-y-auto space-y-3 p-3 border rounded-lg bg-background/50">
              {channelMessages
                .filter(msg => msg.threadId === selectedThread)
                .map((message) => (
                  <div key={message.id} className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {getChannelIcon(message.channel, message.platform)}
                      <span className="capitalize">{message.channel}</span>
                      <span>•</span>
                      <span>{message.timestamp}</span>
                      {message.sentiment && (
                        <>
                          <span>•</span>
                          <span className={getSentimentColor(message.sentiment)}>
                            {message.sentiment}
                          </span>
                        </>
                      )}
                    </div>
                    
                    <div className={cn(
                      'flex gap-2',
                      message.isInbound ? 'justify-start' : 'justify-end'
                    )}>
                      {message.isInbound && (
                        <Avatar className="h-6 w-6 mt-1">
                          <AvatarFallback className="text-xs">
                            {message.customer.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className={cn(
                        'max-w-xs lg:max-w-md px-3 py-2 rounded-lg',
                        message.isInbound 
                          ? 'bg-background border' 
                          : 'bg-primary text-primary-foreground'
                      )}>
                        <p className="text-sm">{message.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Message Input */}
            <div className="space-y-2">
              <div className="flex gap-2 text-xs">
                <Badge variant="outline" className="text-xs">
                  <MessageCircle className="h-3 w-3 mr-1" />
                  WhatsApp
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Mail className="h-3 w-3 mr-1" />
                  Email
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <MessageSquare className="h-3 w-3 mr-1" />
                  Live Chat
                </Badge>
              </div>
              
              <div className="flex gap-2">
                <Input
                  placeholder="Type your unified response..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="flex-1"
                />
                <Button variant="ghost" size="sm">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Smile className="h-4 w-4" />
                </Button>
                <Button size="sm">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderActiveCallsView = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Phone className="h-5 w-5 text-green-600" />
        Active Calls
      </h3>

      <div className="grid gap-4 md:grid-cols-2">
        {activeCalls.map((call) => (
          <Card key={call.id} className="border-2 border-green-200">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{call.customer}</h4>
                    <p className="text-sm text-muted-foreground">{call.phoneNumber}</p>
                  </div>
                  <Badge className={getCallStatusColor(call.status)}>
                    {call.status.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4" />
                    <span>{call.duration}</span>
                    <Badge variant="outline" className="text-xs">
                      {call.type}
                    </Badge>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <MicOff className="h-4 w-4 mr-2" />
                    Mute
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Volume2 className="h-4 w-4 mr-2" />
                    Hold
                  </Button>
                  <Button size="sm" variant="destructive">
                    End Call
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-blue-600" />
          Unified Omnichannel Hub
        </h2>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'unified' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('unified')}
          >
            Unified View
          </Button>
          <Button
            variant={activeView === 'channels' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('channels')}
          >
            Channel Overview
          </Button>
          <Button
            variant={activeView === 'calls' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('calls')}
          >
            Active Calls ({activeCalls.length})
          </Button>
        </div>
      </div>

      {activeView === 'unified' && renderUnifiedView()}
      {activeView === 'calls' && renderActiveCallsView()}
    </div>
  );
};