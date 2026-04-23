import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Phone, Video, MoreHorizontal, Paperclip } from 'lucide-react';
import { useRealtimeChat } from '@/hooks/useRealtimeChat';
import { formatDistanceToNow } from 'date-fns';

interface ClientChatInterfaceProps {
  sessionId?: string;
  onSessionSelect?: (sessionId: string) => void;
}

export const ClientChatInterface: React.FC<ClientChatInterfaceProps> = ({
  sessionId,
  onSessionSelect
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTypingMessage, setIsTypingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  const {
    messages,
    sessions,
    isConnected,
    typingUsers,
    loadSessions,
    loadMessages,
    sendMessage,
    startTyping,
    stopTyping,
    markAsRead
  } = useRealtimeChat(sessionId);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Load messages when session changes
  useEffect(() => {
    if (sessionId) {
      loadMessages(sessionId);
      markAsRead(sessionId);
    }
  }, [sessionId, loadMessages, markAsRead]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !sessionId) return;

    await sendMessage(sessionId, newMessage);
    setNewMessage('');
    stopTyping(sessionId);
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);
    
    if (!isTypingMessage && sessionId) {
      setIsTypingMessage(true);
      startTyping(sessionId);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      if (sessionId) {
        setIsTypingMessage(false);
        stopTyping(sessionId);
      }
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageSenderInfo = (message: any) => {
    const isOwn = message.sender_type === 'recruiter'; // Adjust based on current user type
    return {
      name: isOwn ? 'You' : 'Client',
      initials: isOwn ? 'R' : 'C',
      isOwn
    };
  };

  return (
    <div className="flex h-[600px] bg-background border rounded-lg overflow-hidden">
      {/* Sessions Sidebar */}
      <div className="w-80 border-r bg-muted/30">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-foreground">Active Chats</h3>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Connecting...'}
            </span>
          </div>
        </div>
        
        <ScrollArea className="flex-1">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`p-3 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
                sessionId === session.id ? 'bg-muted' : ''
              }`}
              onClick={() => onSessionSelect?.(session.id)}
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {(session as any).client_projects?.client_name?.[0] || 'C'}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm text-foreground truncate">
                      {(session as any).client_projects?.client_name || 'Client'}
                    </h4>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(session.last_message_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {(session as any).client_projects?.project_title}
                  </p>
                  <Badge 
                    variant={session.status === 'active' ? 'default' : 'secondary'}
                    className="text-xs mt-1"
                  >
                    {session.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {sessionId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-background">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      CN
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-foreground">Client Name</h3>
                    <p className="text-sm text-muted-foreground">Project Title</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Video className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((message) => {
                  const senderInfo = getMessageSenderInfo(message);
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${senderInfo.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      {!senderInfo.isOwn && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {senderInfo.initials}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className={`max-w-[70%] ${senderInfo.isOwn ? 'order-first' : ''}`}>
                        <div
                          className={`p-3 rounded-lg ${
                            senderInfo.isOwn
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-foreground'
                          }`}
                        >
                          {message.message_type === 'system_notification' && (
                            <Badge variant="secondary" className="mb-2 text-xs">
                              System
                            </Badge>
                          )}
                          <p className="text-sm">{message.content}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                        </p>
                      </div>
                      
                      {senderInfo.isOwn && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {senderInfo.initials}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  );
                })}
                
                {/* Typing indicator */}
                {typingUsers.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" />
                      <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.1s]" />
                      <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                    </div>
                    <span>Client is typing...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t bg-background">
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Input
                  value={newMessage}
                  onChange={(e) => handleTyping(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1"
                  disabled={!isConnected}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || !isConnected}
                  size="sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <h3 className="text-lg font-medium mb-2">Select a chat to start messaging</h3>
              <p className="text-sm">Choose a client conversation from the sidebar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};