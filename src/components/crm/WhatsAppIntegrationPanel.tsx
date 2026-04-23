import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { useToast } from '@/hooks/use-toast';
import { 
  MessageCircle, 
  Send, 
  Phone, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Plus
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface WhatsAppSession {
  id: string;
  phone: string;
  wa_contact_id: string;
  status: string;
  created_at: string;
  last_message_at: string;
  context: any;
}

interface WhatsAppMessage {
  id: string;
  session_id: string;
  wa_message_id: string;
  message_type: string;
  message_body: string;
  direction: string;
  from_number: string;
  to_number: string;
  status: string;
  created_at: string;
  raw_payload: any;
}

const WhatsAppIntegrationPanel: React.FC = () => {
  const [selectedSession, setSelectedSession] = useState<WhatsAppSession | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const { tenantId } = useTenant();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch WhatsApp sessions
  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ['whatsapp-sessions', tenantId],
    queryFn: async () => {
      if (!tenantId) return [];

      const { data, error } = await supabase
        .from('whatsapp_sessions')
        .select('*')
        .order('last_message_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!tenantId,
    refetchInterval: 10000, // Poll every 10 seconds
  });

  // Fetch messages for selected session
  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['whatsapp-messages', selectedSession?.id],
    queryFn: async () => {
      if (!selectedSession?.id) return [];

      const { data, error } = await supabase
        .from('whatsapp_messages')
        .select('*')
        .eq('session_id', selectedSession.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedSession?.id,
    refetchInterval: 5000, // Poll every 5 seconds for real-time feel
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ phone, message }: { phone: string; message: string }) => {
      const { data, error } = await supabase.functions.invoke('whatsapp-send-message', {
        body: { phone, message, sessionId: selectedSession?.id }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['whatsapp-messages'] });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-sessions'] });
      toast({
        title: "Message sent",
        description: "Your WhatsApp message has been sent successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedSession) return;
    
    sendMessageMutation.mutate({
      phone: selectedSession.phone,
      message: newMessage
    });
  };

  const filteredSessions = sessions?.filter(session =>
    session.phone.includes(searchQuery) ||
    session.wa_contact_id.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const getSessionStatus = (session: WhatsAppSession) => {
    const lastMessage = new Date(session.last_message_at);
    const hoursSince = (Date.now() - lastMessage.getTime()) / (1000 * 60 * 60);
    
    if (hoursSince < 1) return { label: 'Active', color: 'bg-green-500' };
    if (hoursSince < 24) return { label: 'Recent', color: 'bg-yellow-500' };
    return { label: 'Inactive', color: 'bg-gray-500' };
  };

  return (
    <div className="flex h-screen">
      {/* Sessions Sidebar */}
      <div className="w-1/3 border-r bg-muted/30">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">WhatsApp Conversations</h2>
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" />
              New Chat
            </Button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-140px)]">
          <div className="space-y-1 p-2">
            {sessionsLoading ? (
              <div className="p-4 text-center text-muted-foreground">
                Loading conversations...
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No conversations found
              </div>
            ) : (
              filteredSessions.map((session) => {
                const status = getSessionStatus(session);
                return (
                  <SessionItem
                    key={session.id}
                    session={session}
                    status={status}
                    isSelected={selectedSession?.id === session.id}
                    onClick={() => setSelectedSession(session)}
                  />
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedSession ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-background">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      <Phone className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium">{selectedSession.phone}</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedSession.wa_contact_id}
                    </p>
                  </div>
                </div>
                <Badge variant={selectedSession.status === 'active' ? 'default' : 'secondary'}>
                  {selectedSession.status}
                </Badge>
              </div>
            </div>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messagesLoading ? (
                  <div className="text-center text-muted-foreground">
                    Loading messages...
                  </div>
                ) : messages?.length === 0 ? (
                  <div className="text-center text-muted-foreground">
                    No messages in this conversation
                  </div>
                ) : (
                  messages?.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={sendMessageMutation.isPending}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Select a Conversation</h3>
              <p className="text-muted-foreground">
                Choose a WhatsApp conversation to start messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface SessionItemProps {
  session: WhatsAppSession;
  status: { label: string; color: string };
  isSelected: boolean;
  onClick: () => void;
}

const SessionItem: React.FC<SessionItemProps> = ({ session, status, isSelected, onClick }) => {
  return (
    <div
      className={`p-3 rounded-lg cursor-pointer transition-colors ${
        isSelected ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-muted/50'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${status.color}`} />
          <span className="font-medium truncate">{session.phone}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(session.last_message_at), { addSuffix: true })}
        </span>
      </div>
      <p className="text-sm text-muted-foreground truncate">
        Contact: {session.wa_contact_id}
      </p>
    </div>
  );
};

interface MessageBubbleProps {
  message: WhatsAppMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isOutgoing = message.direction === 'outbound';

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] p-3 rounded-lg ${
          isOutgoing
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted'
        }`}
      >
        <p className="text-sm">{message.message_body}</p>
        <div className="flex items-center gap-1 mt-1">
          <span className="text-xs opacity-70">
            {format(new Date(message.created_at), 'h:mm a')}
          </span>
          {isOutgoing && (
            <>
              {message.status === 'sent' && (
                <CheckCircle2 className="h-3 w-3 opacity-70" />
              )}
              {message.status === 'delivered' && (
                <div className="flex">
                  <CheckCircle2 className="h-3 w-3 opacity-70" />
                  <CheckCircle2 className="h-3 w-3 opacity-70 -ml-1" />
                </div>
              )}
              {message.status === 'failed' && (
                <AlertCircle className="h-3 w-3 text-destructive" />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppIntegrationPanel;