import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, 
  Send, 
  Mic, 
  Square, 
  Brain, 
  Lightbulb, 
  TrendingUp,
  FileText,
  Calendar,
  Users,
  BarChart3,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    category?: string;
    confidence?: number;
    suggestions?: string[];
    actions?: Array<{
      label: string;
      action: () => void;
    }>;
  };
}

interface AIInsight {
  id: string;
  title: string;
  description: string;
  type: 'trend' | 'anomaly' | 'opportunity' | 'risk';
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  actions: Array<{
    label: string;
    action: () => void;
  }>;
}

export const AdvancedAIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      type: 'system',
      content: 'Hi! I\'m your AI assistant. I can help you with analytics, automation, and business insights. What would you like to explore?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock AI insights
  const insights: AIInsight[] = [
    {
      id: '1',
      title: 'Sales Performance Surge',
      description: 'Sales revenue increased by 23% this month compared to last month',
      type: 'trend',
      confidence: 0.92,
      impact: 'high',
      actions: [
        { label: 'View Details', action: () => {} },
        { label: 'Create Report', action: () => {} }
      ]
    },
    {
      id: '2',
      title: 'Customer Support Optimization',
      description: 'Response time can be improved by 40% with workflow automation',
      type: 'opportunity',
      confidence: 0.87,
      impact: 'medium',
      actions: [
        { label: 'Setup Automation', action: () => {} },
        { label: 'Learn More', action: () => {} }
      ]
    },
    {
      id: '3',
      title: 'Resource Allocation Alert',
      description: 'Marketing team utilization is below optimal levels',
      type: 'anomaly',
      confidence: 0.78,
      impact: 'medium',
      actions: [
        { label: 'Reassign Tasks', action: () => {} },
        { label: 'View Schedule', action: () => {} }
      ]
    }
  ];

  const quickActions = [
    { icon: BarChart3, label: 'Generate Report', query: 'Generate a sales performance report for this month' },
    { icon: Calendar, label: 'Schedule Meeting', query: 'Help me schedule a team meeting for next week' },
    { icon: Users, label: 'Team Analytics', query: 'Show me team productivity insights' },
    { icon: TrendingUp, label: 'Forecast Data', query: 'Provide revenue forecast for next quarter' },
    { icon: FileText, label: 'Create Document', query: 'Help me create a project proposal document' },
    { icon: Zap, label: 'Automate Task', query: 'Set up automation for routine tasks' }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (message: string = input) => {
    if (!message.trim()) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: AIMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: generateAIResponse(message),
        timestamp: new Date(),
        metadata: {
          confidence: 0.85,
          suggestions: ['Learn more', 'Take action', 'View details'],
          actions: [
            { label: 'Create Task', action: () => {} },
            { label: 'Schedule Follow-up', action: () => {} }
          ]
        }
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsThinking(false);
    }, 1500);
  };

  const generateAIResponse = (query: string): string => {
    const responses = {
      report: "I've analyzed your sales data and found several key trends. Revenue has increased 23% month-over-month, with the highest growth in the enterprise segment. Would you like me to create a detailed report?",
      meeting: "I can help you schedule a team meeting. Based on your team's availability, I suggest Tuesday at 2 PM or Wednesday at 10 AM. Should I send calendar invites?",
      analytics: "Your team productivity metrics show strong performance. Average task completion is up 15%, and collaboration scores have improved significantly. The development team is leading in efficiency.",
      forecast: "Based on current trends and historical data, I predict a 18% revenue increase next quarter. Key growth drivers include new product launches and expanded market reach.",
      default: "I understand you're looking for assistance. I can help with reports, scheduling, analytics, forecasting, and automation. What specific area would you like to explore?"
    };

    const lowercaseQuery = query.toLowerCase();
    if (lowercaseQuery.includes('report')) return responses.report;
    if (lowercaseQuery.includes('meeting') || lowercaseQuery.includes('schedule')) return responses.meeting;
    if (lowercaseQuery.includes('team') || lowercaseQuery.includes('analytics')) return responses.analytics;
    if (lowercaseQuery.includes('forecast') || lowercaseQuery.includes('predict')) return responses.forecast;
    return responses.default;
  };

  const handleQuickAction = (query: string) => {
    handleSendMessage(query);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend': return TrendingUp;
      case 'opportunity': return Lightbulb;
      case 'anomaly': return Brain;
      case 'risk': return Brain;
      default: return Brain;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'trend': return 'text-blue-500';
      case 'opportunity': return 'text-green-500';
      case 'anomaly': return 'text-yellow-500';
      case 'risk': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto h-[600px] flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-2">
          <Bot className="h-5 w-5 text-primary" />
          <span>AI Assistant</span>
          <Badge variant="secondary" className="ml-auto">
            Advanced
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="mx-6 mb-4">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="actions">Quick Actions</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="flex-1 flex flex-col px-6 pb-6">
            {/* Messages Area */}
            <div className="flex-1 overflow-auto space-y-4 mb-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex",
                      message.type === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div className={cn(
                      "max-w-[80%] rounded-lg px-4 py-2",
                      message.type === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted'
                    )}>
                      <p className="text-sm">{message.content}</p>
                      {message.metadata?.actions && (
                        <div className="flex space-x-2 mt-2">
                          {message.metadata.actions.map((action, index) => (
                            <Button 
                              key={index}
                              variant="outline" 
                              size="sm"
                              onClick={action.action}
                              className="text-xs"
                            >
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {isThinking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-muted rounded-lg px-4 py-2">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-muted-foreground">AI is thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="flex space-x-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your business..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
              />
              <Button
                onClick={() => setIsRecording(!isRecording)}
                variant={isRecording ? "destructive" : "outline"}
                size="icon"
              >
                {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button onClick={() => handleSendMessage()} disabled={!input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="flex-1 px-6 pb-6">
            <div className="space-y-4">
              {insights.map((insight) => {
                const Icon = getInsightIcon(insight.type);
                const colorClass = getInsightColor(insight.type);
                
                return (
                  <Card key={insight.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Icon className={cn("h-5 w-5 mt-0.5", colorClass)} />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-sm">{insight.title}</h4>
                            <Badge variant={insight.impact === 'high' ? 'default' : 'secondary'}>
                              {insight.impact} impact
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{insight.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              Confidence: {Math.round(insight.confidence * 100)}%
                            </span>
                            <div className="flex space-x-2">
                              {insight.actions.map((action, index) => (
                                <Button 
                                  key={index}
                                  variant="outline" 
                                  size="sm"
                                  onClick={action.action}
                                  className="text-xs"
                                >
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="actions" className="flex-1 px-6 pb-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="h-20 flex flex-col items-center justify-center space-y-2"
                  onClick={() => handleQuickAction(action.query)}
                >
                  <action.icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{action.label}</span>
                </Button>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default AdvancedAIAssistant;