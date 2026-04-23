import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, Sparkles, MessageCircle } from 'lucide-react';

export const AIAssistantPanel: React.FC = () => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Mock conversation history
  const recentQueries = [
    "What's my next renewal date?",
    "Generate CAC document",
    "Show my usage stats"
  ];

  const quickActions = [
    { label: 'Check Renewal', action: () => {} },
    { label: 'Submit Ticket', action: () => {} },
    { label: 'View Invoices', action: () => {} }
  ];

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    setIsTyping(true);
    // Simulate AI response delay
    setTimeout(() => {
      setIsTyping(false);
      setMessage('');
    }, 2000);
  };

  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-full">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          AI Assistant
          <Badge variant="secondary" className="ml-auto">
            <Sparkles className="h-3 w-3 mr-1" />
            Smart
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Quick Actions</p>
          <div className="space-y-1">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-sm"
                onClick={action.action}
              >
                <MessageCircle className="h-3 w-3 mr-2" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Recent Queries */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Recent Queries</p>
          <div className="space-y-1">
            {recentQueries.map((query, index) => (
              <button
                key={index}
                className="w-full text-left p-2 text-sm bg-muted/30 rounded-md hover:bg-muted/50 transition-colors"
                onClick={() => setMessage(query)}
              >
                {query}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Ask me anything</p>
          <div className="flex gap-2">
            <Input
              placeholder="Type your question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={isTyping}
            />
            <Button 
              size="sm" 
              onClick={handleSendMessage}
              disabled={isTyping || !message.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {isTyping && (
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Bot className="h-3 w-3 animate-pulse" />
              AI is thinking...
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};