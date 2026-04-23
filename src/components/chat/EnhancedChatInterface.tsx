
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  MessageSquare, 
  Send, 
  X, 
  Minimize2, 
  Bot, 
  User,
  Brain,
  Zap,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEnhancedChat } from '@/hooks/useEnhancedChat';
import { aiChatService } from '@/services/aiChatService';
import { HybridChatManager } from './HybridChatManager';
import { ServiceRecommendations } from './ServiceRecommendations';

export interface EnhancedChatInterfaceProps {
  onClose?: () => void;
  onMinimize?: () => void;
  isMinimized?: boolean;
  className?: string;
}

export const EnhancedChatInterface: React.FC<EnhancedChatInterfaceProps> = ({
  onClose,
  onMinimize,
  isMinimized = false,
  className = ''
}) => {
  const [input, setInput] = useState('');
  const [aiConfidence, setAiConfidence] = useState(0.8);
  const [lastAIResponse, setLastAIResponse] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    isLoading,
    sessionId,
    recommendations,
    isLoadingRecommendations,
    sendMessage,
    acceptRecommendation,
    rejectRecommendation,
    refreshRecommendations
  } = useEnhancedChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const messageContent = input.trim();
    setInput('');
    setUserQuery(messageContent);

    try {
      // Process conversation history for context
      const conversationHistory = messages.map(msg => ({
        role: msg.message_type as 'user' | 'assistant',
        content: msg.content,
        timestamp: msg.created_at
      }));

      // Send message with context
      const response = await aiChatService.sendMessage(messageContent, sessionId || undefined);
      setAiConfidence(response.confidence || 0.8);
      setLastAIResponse(response.content);

      // Send the actual message through the enhanced chat system
      await sendMessage(messageContent);

      // Handle sales context if available
      if (response.salesContext) {
        const context = response.salesContext;
        const salesData = {
          leadQuality: context.leadQuality || 'cold',
          salesStage: context.salesStage || 'initial'
        };
        console.log('Sales context:', salesData);
      }

      // Handle human escalation
      if (response.requiresHumanAgent) {
        console.log('Human agent required');
      }

    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleEscalateToHuman = () => {
    console.log('Escalating to human agent');
    // Implementation for human escalation
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (isMinimized) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ type: "spring", duration: 0.3 }}
      className={`fixed bottom-20 right-6 z-50 ${className}`}
    >
      <div className="flex gap-4">
        {/* Service Recommendations Panel */}
        {recommendations.length > 0 && (
          <ServiceRecommendations
            recommendations={recommendations}
            isLoading={isLoadingRecommendations}
            onAccept={acceptRecommendation}
            onReject={rejectRecommendation}
            onRefresh={refreshRecommendations}
          />
        )}

        {/* Main Chat Interface */}
        <Card className="w-96 h-[500px] bg-background/95 backdrop-blur-md border shadow-2xl">
          {/* Header */}
          <CardHeader className="pb-3 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">AI Assistant</CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                      Online
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Brain className="h-3 w-3 text-blue-600" />
                      <span className="text-xs text-muted-foreground">
                        {Math.round(aiConfidence * 100)}% confident
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {onMinimize && (
                  <Button variant="ghost" size="sm" onClick={onMinimize} className="h-8 w-8 p-0">
                    <Minimize2 className="h-4 w-4" />
                  </Button>
                )}
                {onClose && (
                  <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          {/* Messages Area */}
          <CardContent className="p-0 flex flex-col h-[380px]">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-8">
                    <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <h3 className="font-medium text-sm mb-1">Welcome! I'm here to help</h3>
                    <p className="text-xs text-muted-foreground">
                      Ask me about our services, book a space, or get business advice
                    </p>
                  </div>
                )}

                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`flex gap-3 ${
                        message.message_type === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.message_type === 'assistant' && (
                        <div className="p-1.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shrink-0 mt-1">
                          <Bot className="h-3 w-3 text-white" />
                        </div>
                      )}
                      
                      <div
                        className={`max-w-[280px] rounded-lg px-3 py-2 text-sm ${
                          message.message_type === 'user'
                            ? 'bg-primary text-primary-foreground ml-auto'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs opacity-70">
                            {formatTimestamp(message.created_at)}
                          </span>
                        </div>
                      </div>

                      {message.message_type === 'user' && (
                        <div className="p-1.5 bg-primary rounded-full shrink-0 mt-1">
                          <User className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="p-1.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shrink-0">
                      <Bot className="h-3 w-3 text-white" />
                    </div>
                    <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-xs text-muted-foreground">AI is thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            <Separator />

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-4">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={isLoading}
                  className="flex-1 text-sm"
                  autoFocus
                />
                <Button 
                  type="submit" 
                  size="sm" 
                  disabled={!input.trim() || isLoading}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Hybrid Chat Manager */}
        {sessionId && (
          <HybridChatManager
            sessionId={sessionId}
            onEscalate={handleEscalateToHuman}
          />
        )}
      </div>
    </motion.div>
  );
};

export default EnhancedChatInterface;
