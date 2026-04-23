import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  MessageCircle, 
  Send, 
  Minimize2, 
  Maximize2, 
  User, 
  Bot,
  Phone,
  Mail,
  Calendar,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Message {
  id: string;
  content: string;
  type: 'user' | 'assistant' | 'system';
  timestamp: string;
  metadata?: any;
}

interface LeadData {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  message?: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadData, setLeadData] = useState<LeadData>({});
  const [agentAvailable, setAgentAvailable] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize visitor tracking
  useEffect(() => {
    initializeVisitor();
    trackPageView();
    
    // Set up real-time presence
    const channel = supabase.channel('support-agents');
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setAgentAvailable(Object.keys(state).length > 0);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeVisitor = async () => {
    try {
      // Check for existing visitor ID in localStorage
      let vId = localStorage.getItem('visitor_id');
      
      if (!vId) {
        // Create new visitor
        const { data, error } = await supabase
          .from('visitors')
          .insert({
            ip_address: await getVisitorIP(),
            user_agent: navigator.userAgent,
            referrer: document.referrer,
            landing_page: window.location.pathname,
            metadata: {
              screen_resolution: `${screen.width}x${screen.height}`,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              language: navigator.language
            }
          })
          .select()
          .single();

        if (error) throw error;
        vId = data.id;
        localStorage.setItem('visitor_id', vId);
      }
      
      setVisitorId(vId);
    } catch (error) {
      console.error('Error initializing visitor:', error);
    }
  };

  const getVisitorIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  };

  const trackPageView = async () => {
    if (!visitorId) return;
    
    try {
      await supabase
        .from('visitor_page_views')
        .insert({
          visitor_id: visitorId,
          page_path: window.location.pathname,
          page_title: document.title,
          time_spent: 0
        });
    } catch (error) {
      console.error('Error tracking page view:', error);
    }
  };

  const startChatSession = async () => {
    if (!visitorId) return;

    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          visitor_id: visitorId,
          status: 'active',
          ai_enabled: true,
          metadata: {
            started_from: window.location.href,
            user_agent: navigator.userAgent
          }
        })
        .select()
        .single();

      if (error) throw error;
      setSessionId(data.id);
      
      // Add welcome message
      const welcomeMessage: Message = {
        id: crypto.randomUUID(),
        content: `👋 Hi! I'm your AI assistant. I'm here to help with any questions about our services. 

        ${agentAvailable ? '🟢 Our team is online and available for immediate assistance!' : '🟡 Our team is currently offline, but I can help you right away!'}`,
        type: 'assistant',
        timestamp: new Date().toISOString()
      };
      
      setMessages([welcomeMessage]);
    } catch (error) {
      console.error('Error starting chat session:', error);
      toast.error('Failed to start chat session');
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !sessionId) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      content: inputMessage,
      type: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Save message to database
      await supabase
        .from('chat_messages')
        .insert({
          session_id: sessionId,
          content: inputMessage,
          message_type: 'user',
          metadata: { timestamp: new Date().toISOString() }
        });

      // Simulate AI response (replace with actual AI integration)
      setTimeout(() => {
        const aiResponse = generateAIResponse(inputMessage);
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          content: aiResponse.content,
          type: 'assistant',
          timestamp: new Date().toISOString(),
          metadata: aiResponse.metadata
        };
        
        setMessages(prev => [...prev, assistantMessage]);
        setIsTyping(false);
        
        // Check if lead form should be shown
        if (aiResponse.metadata?.showLeadForm) {
          setShowLeadForm(true);
        }
      }, 1500);

    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      toast.error('Failed to send message');
    }
  };

  const generateAIResponse = (message: string) => {
    const lowerMessage = message.toLowerCase();
    
    // Lead qualification logic
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('quote')) {
      return {
        content: `I'd be happy to help you with pricing information! Our solutions are customized based on your specific needs. 

        To provide you with the most accurate quote, I'd like to connect you with one of our specialists. May I get some contact information?`,
        metadata: { showLeadForm: true, intent: 'pricing_inquiry' }
      };
    }
    
    if (lowerMessage.includes('demo') || lowerMessage.includes('trial')) {
      return {
        content: `Great! I'd love to schedule a personalized demo for you. Our demos typically take 15-30 minutes and can be customized to your specific use case.

        Let me get your contact details so our team can reach out to schedule at your convenience.`,
        metadata: { showLeadForm: true, intent: 'demo_request' }
      };
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return {
        content: `I'm here to help! I can assist with:
        
        ✅ Product information and features
        ✅ Pricing and package details  
        ✅ Demo scheduling
        ✅ Technical questions
        ✅ Getting started guidance
        
        What specifically would you like to know more about?`,
        metadata: { intent: 'general_help' }
      };
    }
    
    // Default response
    return {
      content: `Thanks for your message! I understand you're interested in learning more about our solutions. 

      Our platform offers comprehensive business management tools including CRM, sales automation, analytics, and much more.
      
      Would you like to schedule a quick demo to see how it can benefit your business?`,
      metadata: { intent: 'general_inquiry' }
    };
  };

  const submitLeadForm = async () => {
    try {
      const { error } = await supabase
        .from('sales_leads')
        .insert({
          workspace_id: 'default', // You'll need to set the correct workspace
          name: leadData.name || '',
          email: leadData.email || '',
          phone: leadData.phone,
          company: leadData.company,
          lead_source: 'website_chat',
          lead_score: 75, // High score for chat leads
          status: 'new',
          notes: leadData.message,
          metadata: {
            chat_session_id: sessionId,
            visitor_id: visitorId,
            captured_at: new Date().toISOString()
          }
        });

      if (error) throw error;

      setShowLeadForm(false);
      toast.success('Thank you! Our team will contact you shortly.');
      
      const confirmationMessage: Message = {
        id: crypto.randomUUID(),
        content: `Perfect! I've captured your information and our team will reach out within 24 hours. 

        In the meantime, feel free to ask me any other questions!`,
        type: 'assistant',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, confirmationMessage]);
    } catch (error) {
      console.error('Error submitting lead form:', error);
      toast.error('Failed to submit information');
    }
  };

  const requestHumanAgent = async () => {
    try {
      await supabase
        .from('chat_sessions')
        .update({ 
          needs_human_agent: true,
          metadata: { human_requested_at: new Date().toISOString() }
        })
        .eq('id', sessionId);

      const agentMessage: Message = {
        id: crypto.randomUUID(),
        content: `I've requested a human agent for you. ${agentAvailable ? 'Someone from our team will join the chat shortly!' : 'Our team is currently offline, but they will respond as soon as they are available.'}`,
        type: 'system',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, agentMessage]);
      toast.success('Human agent requested');
    } catch (error) {
      console.error('Error requesting human agent:', error);
      toast.error('Failed to request human agent');
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => {
            setIsOpen(true);
            if (!sessionId) startChatSession();
          }}
          className="rounded-full w-16 h-16 bg-primary hover:bg-primary/90 shadow-lg"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
        {agentAvailable && (
          <div className="absolute -top-2 -right-2">
            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${isMinimized ? 'w-80' : 'w-96'}`}>
      <Card className="shadow-2xl border-0 overflow-hidden">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-foreground rounded-full flex items-center justify-center">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Chat Support</h3>
              <p className="text-xs opacity-75">
                {agentAvailable ? '🟢 Team Online' : '🟡 AI Assistant'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : message.type === 'system'
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type !== 'user' && (
                        <div className="flex-shrink-0 mt-0.5">
                          {message.type === 'assistant' ? (
                            <Bot className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-3 flex items-center space-x-2">
                    <Bot className="h-4 w-4" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Lead Form */}
            {showLeadForm && (
              <div className="border-t p-4 bg-muted/50">
                <h4 className="font-semibold mb-3">Let's connect!</h4>
                <div className="space-y-3">
                  <Input
                    placeholder="Your Name"
                    value={leadData.name || ''}
                    onChange={(e) => setLeadData({...leadData, name: e.target.value})}
                  />
                  <Input
                    type="email"
                    placeholder="Email Address"
                    value={leadData.email || ''}
                    onChange={(e) => setLeadData({...leadData, email: e.target.value})}
                  />
                  <Input
                    placeholder="Phone (optional)"
                    value={leadData.phone || ''}
                    onChange={(e) => setLeadData({...leadData, phone: e.target.value})}
                  />
                  <Input
                    placeholder="Company (optional)"
                    value={leadData.company || ''}
                    onChange={(e) => setLeadData({...leadData, company: e.target.value})}
                  />
                  <Textarea
                    placeholder="How can we help?"
                    rows={2}
                    value={leadData.message || ''}
                    onChange={(e) => setLeadData({...leadData, message: e.target.value})}
                  />
                  <div className="flex space-x-2">
                    <Button onClick={submitLeadForm} className="flex-1">
                      Submit
                    </Button>
                    <Button variant="outline" onClick={() => setShowLeadForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Type your message..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  className="flex-1"
                />
                <Button onClick={sendMessage} disabled={!inputMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2 mt-3">
                <Button variant="outline" size="sm" onClick={requestHumanAgent}>
                  <User className="h-3 w-3 mr-1" />
                  Human Agent
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowLeadForm(true)}>
                  <Calendar className="h-3 w-3 mr-1" />
                  Schedule Demo
                </Button>
                <Button variant="outline" size="sm">
                  <Phone className="h-3 w-3 mr-1" />
                  Call Us
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default ChatWidget;