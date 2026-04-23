import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Mic, 
  MicOff, 
  Send, 
  Zap, 
  TrendingUp, 
  Settings, 
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useInternalAI } from '@/hooks/useInternalAI';
import { useAdvancedAutomation } from '@/hooks/useAdvancedAutomation';
import { usePredictiveAnalytics } from '@/hooks/usePredictiveAnalytics';
import { cn } from '@/lib/utils';

interface AdvancedAIInterfaceProps {
  className?: string;
}

const AdvancedAIInterface: React.FC<AdvancedAIInterfaceProps> = ({ className }) => {
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState('');
  const [currentMode, setCurrentMode] = useState<'chat' | 'automation' | 'prediction'>('chat');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  
  const { generateStreamingInsight, insights, isLoading } = useInternalAI();
  const { executeWorkflow, workflows, isExecuting } = useAdvancedAutomation();
  const { generatePredictions, models, isLoading: isPredicting } = usePredictiveAnalytics();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [insights, streamingResponse]);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        setMessage(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const currentMessage = message;
    setMessage('');
    setStreamingResponse('');

    if (currentMode === 'chat') {
      await generateStreamingInsight(
        {
          department: 'executive',
          action: 'general_analysis',
          data: { query: currentMessage },
          context: 'advanced_ai_interface'
        },
        (chunk) => {
          setStreamingResponse(prev => prev + chunk);
        }
      );
    } else if (currentMode === 'automation') {
      // Handle automation commands
      if (currentMessage.toLowerCase().includes('execute workflow')) {
        const workflowName = currentMessage.match(/execute workflow ["'](.+)["']/i)?.[1];
        if (workflowName && workflows.length > 0) {
          const workflow = workflows.find(w => w.name.toLowerCase().includes(workflowName.toLowerCase()));
          if (workflow) {
            await executeWorkflow(workflow.id, { trigger: 'manual', message: currentMessage });
          }
        }
      }
    } else if (currentMode === 'prediction') {
      // Handle prediction requests
      const predictionMatch = currentMessage.match(/predict (.+) for (.+)/i);
      if (predictionMatch) {
        const [, metric, timeframe] = predictionMatch;
        await generatePredictions('trend_analysis');
      }
    }
  };

  const mapTimeframe = (timeframe: string): '1week' | '1month' | '3months' | '6months' | '1year' => {
    if (timeframe.includes('week')) return '1week';
    if (timeframe.includes('month')) return '1month';
    if (timeframe.includes('quarter')) return '3months';
    if (timeframe.includes('6 month') || timeframe.includes('half year')) return '6months';
    if (timeframe.includes('year')) return '1year';
    return '1month';
  };

  return (
    <Card className={cn("h-[600px] flex flex-col", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Advanced AI Interface
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Badge variant="outline">{currentMode}</Badge>
          </div>
        </CardTitle>
        <CardDescription>
          Real-time AI assistant with voice commands and streaming responses
        </CardDescription>
      </CardHeader>

      <div className="px-6 pb-3">
        <Tabs value={currentMode} onValueChange={setCurrentMode as any} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="chat" className="flex items-center gap-1">
              <Brain className="h-4 w-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="automation" className="flex items-center gap-1">
              <Zap className="h-4 w-4" />
              Automation
            </TabsTrigger>
            <TabsTrigger value="prediction" className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              Prediction
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <CardContent className="flex-1 flex flex-col p-6 pt-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 bg-muted/30 rounded-lg p-4">
          {currentMode === 'chat' && (
            <div className="space-y-3">
              {insights.slice(0, 5).map((insight, index) => (
                <div key={index} className="bg-background rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">{insight.department}</Badge>
                    <span className="text-xs text-muted-foreground">
                      Confidence: {insight.confidence}%
                    </span>
                  </div>
                  <p className="text-sm">{insight.insight}</p>
                  <Progress value={insight.confidence} className="h-1 mt-2" />
                </div>
              ))}
              
              {streamingResponse && (
                <div className="bg-primary/10 rounded-lg p-3 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="animate-pulse h-2 w-2 bg-primary rounded-full" />
                    <span className="text-xs font-medium">AI Streaming...</span>
                  </div>
                  <p className="text-sm">{streamingResponse}</p>
                </div>
              )}
            </div>
          )}

          {currentMode === 'automation' && (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Available workflows: {workflows.length}
              </div>
              {workflows.slice(0, 3).map((workflow) => (
                <div key={workflow.id} className="bg-background rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{workflow.name}</h4>
                    <Badge variant={workflow.is_active ? "default" : "secondary"}>
                      {workflow.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{workflow.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span>Executions: {workflow.execution_count}</span>
                    <span>Success Rate: {workflow.success_rate}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentMode === 'prediction' && (
            <div className="space-y-3">
              {models.slice(0, 5).map((prediction, index) => (
                <div key={index} className="bg-background rounded-lg p-3 border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{prediction.name}</Badge>
                      <span className="text-sm font-medium">{prediction.name}</span>
                    </div>
                    <Badge variant="default">
                      Active
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground">Accuracy: </span>
                      <span className="font-medium">{prediction.accuracy}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Status: </span>
                      <span className="font-medium">Active</span>
                    </div>
                  </div>
                  <Progress value={prediction.accuracy} className="h-1 mt-2" />
                </div>
              ))}
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              placeholder={
                currentMode === 'chat' ? "Ask me anything about your business..." :
                currentMode === 'automation' ? "Execute workflow 'name' or describe automation..." :
                "Predict sales for next month..."
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="resize-none pr-12"
              rows={2}
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-2"
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading || isExecuting || isPredicting}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 text-red-500" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || isLoading || isExecuting || isPredicting}
            className="self-end"
          >
            {(isLoading || isExecuting || isPredicting) ? (
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Status Bar */}
        {(isLoading || isExecuting || isPredicting || isListening) && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <div className="animate-pulse h-2 w-2 bg-primary rounded-full" />
            {isListening && "Listening..."}
            {isLoading && "Generating insight..."}
            {isExecuting && "Executing workflow..."}
            {isPredicting && "Generating prediction..."}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdvancedAIInterface;