
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Bot, MessageSquareText, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface AIToolsAssistantProps {
  toolContext?: string;
  className?: string;
}

const AIToolsAssistant: React.FC<AIToolsAssistantProps> = ({ toolContext, className }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your AI Tools Assistant. How can I help you with your digital tools today?',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Sample AI responses for demo purposes
  // In a real implementation, this would connect to an actual AI service
  const sampleResponses = [
    "Based on your usage patterns, I recommend exploring the Project Management tool to better organize your team's tasks.",
    "I notice you're using the CRM frequently. Did you know you can automate customer follow-ups using the Email Integration feature?",
    "Looking at your business needs, the Accounting tool could help streamline your financial tracking.",
    "The Analytics dashboard shows your team is most active on Tuesdays. Consider scheduling important meetings on that day.",
    "Would you like me to generate a customized report showing how your tool usage compares to similar businesses?",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    
    // Simulate AI processing delay
    setTimeout(() => {
      // Pick a random response for the demo
      const randomResponse = sampleResponses[Math.floor(Math.random() * sampleResponses.length)];
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: randomResponse,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
      
      // Show a toast with a tip occasionally
      if (Math.random() > 0.7) {
        toast.success('Pro Tip', {
          description: 'You can ask the AI assistant for specific tool recommendations based on your business needs.',
          icon: <Sparkles className="h-5 w-5 text-yellow-500" />,
        });
      }
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderSuggestions = () => {
    const suggestions = [
      "How do I integrate CRM with email?",
      "Which tool is best for my team?",
      "Show me analytics for my tools"
    ];
    
    return (
      <div className="flex flex-wrap gap-2 mt-3">
        {suggestions.map((suggestion, index) => (
          <Button 
            key={index}
            variant="outline" 
            size="sm"
            className="text-xs bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            onClick={() => {
              setInputValue(suggestion);
              // Auto-send after a short delay
              setTimeout(() => handleSendMessage(), 500);
            }}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    );
  };

  return (
    <Card className={`border-blue-200 overflow-hidden ${className}`}>
      <CardHeader className="bg-blue-50 border-b p-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-700" />
          <CardTitle className="text-base text-blue-800">AI Tools Assistant</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex flex-col h-[400px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.isUser
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {!message.isUser && <CheckCircle2 className="inline-block ml-1 h-3 w-3" />}
                </p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 rounded-lg rounded-bl-none max-w-[80%] p-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <p className="text-sm">AI is thinking...</p>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="border-t p-3 bg-white">
          {messages.length <= 2 && renderSuggestions()}
          <div className="flex gap-2 mt-2">
            <div className="relative flex-1">
              <Input
                placeholder="Ask me anything about your tools..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pr-10"
                disabled={isLoading}
              />
              <MessageSquareText className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
            </div>
            <Button 
              onClick={handleSendMessage} 
              disabled={!inputValue.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIToolsAssistant;
