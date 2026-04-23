import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAI } from '@/hooks/useAI';
import { supabase } from '@/integrations/supabase/client';
import { Mic, MicOff, Brain, TrendingUp, Users, Target, Send, Volume2 } from 'lucide-react';
import { toast } from 'sonner';

interface AIInsight {
  id: string;
  type: 'lead_analysis' | 'deal_prediction' | 'market_insight' | 'action_recommendation';
  title: string;
  content: string;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  data: any;
  timestamp: string;
}

interface PredictiveScore {
  leadScore: number;
  winProbability: number;
  customerLifetimeValue: number;
  churnRisk: number;
  factors: string[];
}

// Add speech recognition types
interface SpeechRecognitionEvent {
  results: { [key: number]: { [key: number]: { transcript: string } } };
}

interface SpeechRecognitionInterface {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: () => void;
  start: () => void;
  stop: () => void;
}

const EnhancedAISalesAssistant: React.FC = () => {
  const { callAI, loading } = useAI();
  const [query, setQuery] = useState('');
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastResponse, setLastResponse] = useState<string>('');
  const recognitionRef = useRef<SpeechRecognitionInterface | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        toast.error('Voice recognition failed');
      };
    }

    // Initialize speech synthesis
    synthRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    } else {
      toast.error('Voice recognition not supported');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const speak = (text: string) => {
    if (synthRef.current) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      synthRef.current.speak(utterance);
    }
  };

  const handleAIQuery = async () => {
    if (!query.trim()) return;

    try {
      const result = await callAI({
        module: 'sales',
        action: 'enhanced_analysis',
        data: { query, context: 'sales_assistance' },
        context: 'Enhanced AI Sales Assistant with GPT-5 capabilities'
      });

      if (result?.result) {
        const newInsight: AIInsight = {
          id: Date.now().toString(),
          type: 'action_recommendation',
          title: 'AI Analysis Result',
          content: result.result,
          confidence: 85,
          priority: 'high',
          data: result,
          timestamp: new Date().toISOString()
        };

        setInsights(prev => [newInsight, ...prev.slice(0, 9)]);
        setLastResponse(result.result);
        
        // Auto-speak response if voice was used for input
        if (isListening) {
          speak(result.result);
        }
      }
    } catch (error) {
      toast.error('AI analysis failed');
    }

    setQuery('');
  };

  const generatePredictiveScoring = async (leadData: any) => {
    try {
      const result = await callAI({
        module: 'sales',
        action: 'predictive_scoring',
        data: leadData,
        context: 'Generate comprehensive lead scoring with ML predictions'
      });

      if (result?.result) {
        const scoreInsight: AIInsight = {
          id: Date.now().toString(),
          type: 'lead_analysis',
          title: 'Predictive Lead Scoring',
          content: result.result,
          confidence: 92,
          priority: 'high',
          data: result,
          timestamp: new Date().toISOString()
        };

        setInsights(prev => [scoreInsight, ...prev.slice(0, 9)]);
      }
    } catch (error) {
      toast.error('Predictive scoring failed');
    }
  };

  const analyzeMarketTrends = async () => {
    try {
      const result = await callAI({
        module: 'sales',
        action: 'market_analysis',
        data: { timeframe: '30days', focus: 'competitive_intelligence' },
        context: 'Analyze current market trends and competitive landscape'
      });

      if (result?.result) {
        const marketInsight: AIInsight = {
          id: Date.now().toString(),
          type: 'market_insight',
          title: 'Market Trend Analysis',
          content: result.result,
          confidence: 78,
          priority: 'medium',
          data: result,
          timestamp: new Date().toISOString()
        };

        setInsights(prev => [marketInsight, ...prev.slice(0, 9)]);
      }
    } catch (error) {
      toast.error('Market analysis failed');
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600';
    if (confidence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Enhanced AI Sales Assistant
            <Badge variant="secondary">GPT-5 Powered</Badge>
          </CardTitle>
          <CardDescription>
            Advanced AI analysis with voice interaction, predictive scoring, and market intelligence
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Ask me anything about your sales data, leads, or market trends..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAIQuery()}
              className="flex-1"
            />
            <Button
              variant={isListening ? "destructive" : "outline"}
              size="icon"
              onClick={isListening ? stopListening : startListening}
              disabled={!recognitionRef.current}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button onClick={handleAIQuery} disabled={loading || !query.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {lastResponse && (
            <div className="mb-4 p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Latest AI Response</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => speak(lastResponse)}
                  disabled={isPlaying}
                >
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm">{lastResponse}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              onClick={() => generatePredictiveScoring({ sample: 'lead_data' })}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Target className="h-6 w-6 text-blue-600" />
              <span className="text-sm font-medium">Predictive Scoring</span>
              <span className="text-xs text-muted-foreground">AI-powered lead analysis</span>
            </Button>

            <Button
              variant="outline"
              onClick={analyzeMarketTrends}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <TrendingUp className="h-6 w-6 text-green-600" />
              <span className="text-sm font-medium">Market Intelligence</span>
              <span className="text-xs text-muted-foreground">Competitive analysis</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => setQuery('What are my top action items for today?')}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Users className="h-6 w-6 text-purple-600" />
              <span className="text-sm font-medium">Action Recommendations</span>
              <span className="text-xs text-muted-foreground">Priority tasks</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Insights & Recommendations</CardTitle>
          <CardDescription>
            Real-time AI analysis and recommendations based on your sales data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {insights.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No insights generated yet. Ask me a question to get started!</p>
              </div>
            ) : (
              insights.map((insight) => (
                <div key={insight.id} className="p-4 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{insight.title}</h4>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(insight.priority)}>
                        {insight.priority}
                      </Badge>
                      <span className={`text-sm font-medium ${getConfidenceColor(insight.confidence)}`}>
                        {insight.confidence}% confidence
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{insight.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(insight.timestamp).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedAISalesAssistant;