import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Bot, User, Users, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  content: string;
  message_type: string;
  created_at: string;
  metadata?: any;
}

const LiveChat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Subscribe to realtime messages
  useEffect(() => {
    if (!sessionId) return;

    const channel = supabase
      .channel(`chat-${sessionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `session_id=eq.${sessionId}`,
      }, (payload) => {
        const newMsg = payload.new as ChatMessage;
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  const startChat = async () => {
    if (!user?.id) {
      toast.error('You must be logged in to start a chat');
      return;
    }

    setIsLoading(true);
    try {
      // Create a new chat session
      const { data: session, error: sessionError } = await supabase
        .from('chat_sessions')
        .insert({
          status: 'active',
          ai_enabled: true,
          metadata: { user_id: user.id, user_email: user.email },
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      setSessionId(session.id);
      setIsConnected(true);

      // Insert AI greeting
      const { error: msgError } = await supabase
        .from('chat_messages')
        .insert({
          session_id: session.id,
          content: "Hello! I'm here to help you with any questions about Workcentral. How can I assist you today?",
          message_type: 'bot',
          metadata: { sender_name: 'AI Assistant' },
        });

      if (msgError) throw msgError;

      // Load initial messages
      const { data: msgs } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', session.id)
        .order('created_at', { ascending: true });

      setMessages(msgs || []);
    } catch (error) {
      console.error('Error starting chat:', error);
      toast.error('Failed to start chat session');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !sessionId || !user?.id) return;

    const messageText = newMessage;
    setNewMessage('');

    try {
      // Insert user message
      await supabase
        .from('chat_messages')
        .insert({
          session_id: sessionId,
          content: messageText,
          message_type: 'user',
          metadata: { sender_name: 'You', user_id: user.id },
        });

      // Simulate AI response
      setIsTyping(true);
      setTimeout(async () => {
        const aiResponse = getAIResponse(messageText);
        await supabase
          .from('chat_messages')
          .insert({
            session_id: sessionId,
            content: aiResponse,
            message_type: 'bot',
            metadata: { sender_name: 'AI Assistant' },
          });
        setIsTyping(false);
      }, 1500);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const getAIResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    if (message.includes('billing')) {
      return "I can help you with billing questions. For account-specific billing issues, I recommend creating a support ticket or speaking with our billing team. Would you like me to help you create a ticket?";
    } else if (message.includes('workspace') || message.includes('office')) {
      return "Workspace-related questions are common! I can guide you through workspace setup, virtual office booking, and member management. What specific aspect would you like help with?";
    } else if (message.includes('integration')) {
      return "Integrations are a powerful feature of Workcentral. We support many third-party tools and APIs. Check our API documentation or let me know which specific integration you're interested in.";
    } else if (message.includes('help') || message.includes('support')) {
      return "I'm here to help! You can ask me about workspace management, billing, integrations, or any other Workcentral features. For complex issues, I can connect you with a human agent.";
    } else {
      return "I understand your question. Let me help you with that. Would you like me to connect you with a human agent for more detailed assistance?";
    }
  };

  const escalateToHuman = async () => {
    if (!sessionId) return;

    try {
      await supabase
        .from('chat_sessions')
        .update({ needs_human_agent: true })
        .eq('id', sessionId);

      await supabase
        .from('chat_messages')
        .insert({
          session_id: sessionId,
          content: "I'm connecting you with a human agent. Please wait a moment while I find someone to help you.",
          message_type: 'bot',
          metadata: { sender_name: 'AI Assistant' },
        });

      toast.success('Human agent requested');
    } catch (error) {
      console.error('Error escalating:', error);
    }
  };

  const endSession = async () => {
    if (sessionId) {
      await supabase
        .from('chat_sessions')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('id', sessionId);
    }

    setIsConnected(false);
    setMessages([]);
    setSessionId(null);
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Live Chat Support</CardTitle>
          <CardDescription>Connect with our AI assistant or human agents</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex justify-center">
            <Bot className="h-12 w-12 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Ready to Help</h3>
            <p className="text-muted-foreground">Click below to start a conversation with our support team.</p>
          </div>
          <Button onClick={startChat} disabled={isLoading}>
            {isLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Starting...</> : 'Start Live Chat'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <CardTitle className="text-lg">Live Chat</CardTitle>
              <Badge variant="secondary">Active</Badge>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={escalateToHuman}>
                <Users className="h-4 w-4 mr-1" />
                Human Agent
              </Button>
              <Button variant="outline" size="sm" onClick={endSession}>
                End Chat
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="h-96 overflow-y-auto space-y-4 border rounded-lg p-4 bg-muted/20">
            {messages.map((message) => {
              const isUser = message.message_type === 'user';
              return (
                <div
                  key={message.id}
                  className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                      isUser ? 'bg-primary text-primary-foreground ml-auto' : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.created_at || '').toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              );
            })}
            
            {isTyping && (
              <div className="flex items-start space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                </Avatar>
                <div className="bg-muted px-3 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="flex space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <Button onClick={sendMessage} disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LiveChat;
