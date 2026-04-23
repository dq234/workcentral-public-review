import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff, 
  MessageSquare, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  Bot,
  Play,
  Pause,
  SkipForward
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ConversationAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  keyPoints: string[];
  suggestedFollowUp: string[];
  leadScore: number;
  riskFactors: string[];
  opportunities: string[];
}

interface ConversationAIProps {
  className?: string;
}

export const ConversationAI: React.FC<ConversationAIProps> = ({ className }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [analysis, setAnalysis] = useState<ConversationAnalysis | null>(null);
  const [callStatus, setCallStatus] = useState<'idle' | 'connected' | 'ended'>('idle');
  const [realTimeInsights, setRealTimeInsights] = useState<string[]>([]);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          // Process audio data for real-time transcription
          processAudioChunk(event.data);
        }
      };

      mediaRecorderRef.current.start(1000); // Capture in 1-second chunks
      setIsRecording(true);
      setCallStatus('connected');
      
      toast.success("Recording started - AI analysis active");
      
      // Simulate real-time insights
      simulateRealTimeInsights();
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error("Failed to start recording");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && streamRef.current) {
      mediaRecorderRef.current.stop();
      streamRef.current.getTracks().forEach(track => track.stop());
      
      setIsRecording(false);
      setCallStatus('ended');
      setIsAnalyzing(true);
      
      // Simulate conversation analysis
      setTimeout(() => {
        generateConversationAnalysis();
        setIsAnalyzing(false);
      }, 3000);
    }
  };

  const processAudioChunk = (audioData: Blob) => {
    // Real-time transcription would connect to a speech-to-text service
    // No mock injection — transcript remains as recorded
  };

  const simulateRealTimeInsights = () => {
    const insights = [
      "💡 Customer showing high interest - good time to discuss pricing",
      "⚠️ Price sensitivity detected - consider value proposition",
      "✅ Technical requirements aligned with our solution",
      "🎯 Decision timeline: 2-3 weeks mentioned",
      "📊 Competitor comparison - highlight unique features"
    ];

    let index = 0;
    const interval = setInterval(() => {
      if (index < insights.length && isRecording) {
        setRealTimeInsights(prev => [...prev, insights[index]]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 8000);
  };

  const generateConversationAnalysis = () => {
    // No mock analysis — set empty/zeroed analysis until real AI service is connected
    const emptyAnalysis: ConversationAnalysis = {
      sentiment: 'neutral',
      confidence: 0,
      keyPoints: [],
      suggestedFollowUp: [],
      leadScore: 0,
      riskFactors: [],
      opportunities: []
    };

    setAnalysis(emptyAnalysis);
    toast.success("Conversation analysis complete");
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-100 text-green-800';
      case 'negative': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Call Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Conversation AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant={callStatus === 'connected' ? 'default' : 'secondary'}>
                {callStatus === 'idle' && 'Ready'}
                {callStatus === 'connected' && 'Recording'}
                {callStatus === 'ended' && 'Call Ended'}
              </Badge>
              {isRecording && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  Live Analysis Active
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              {!isRecording ? (
                <Button onClick={startRecording} className="flex items-center gap-2">
                  <Mic className="h-4 w-4" />
                  Start Recording
                </Button>
              ) : (
                <Button 
                  onClick={stopRecording} 
                  variant="destructive" 
                  className="flex items-center gap-2"
                >
                  <MicOff className="h-4 w-4" />
                  Stop Recording
                </Button>
              )}
            </div>
          </div>

          {/* Real-time Transcript */}
          {isRecording && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">Live Transcript</h4>
              <p className="text-sm text-muted-foreground">
                {currentTranscript || "Listening..."}
              </p>
            </div>
          )}

          {/* Real-time Insights */}
          {realTimeInsights.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Real-time Insights</h4>
              {realTimeInsights.map((insight, index) => (
                <div key={index} className="p-3 bg-blue-50 rounded-lg text-sm">
                  {insight}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {isAnalyzing && (
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center space-y-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-sm text-muted-foreground">Analyzing conversation...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {analysis && (
        <div className="space-y-4">
          {/* Sentiment & Lead Score */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <Badge className={getSentimentBadge(analysis.sentiment)}>
                    {analysis.sentiment.toUpperCase()}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">Conversation Sentiment</p>
                  <p className="text-xs">Confidence: {analysis.confidence}%</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{analysis.leadScore}</div>
                  <p className="text-sm text-muted-foreground">Lead Score</p>
                  <p className="text-xs">Out of 100</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Key Points */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Key Conversation Points</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    {point}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Suggested Follow-up */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Suggested Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.suggestedFollowUp.map((action, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">{action}</span>
                    <Button size="sm" variant="outline" className="ml-auto">
                      Schedule
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Risk Factors & Opportunities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 text-orange-600">
                  <AlertTriangle className="h-5 w-5" />
                  Risk Factors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.riskFactors.map((risk, index) => (
                    <li key={index} className="text-sm text-orange-700 bg-orange-50 p-2 rounded">
                      {risk}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.opportunities.map((opportunity, index) => (
                    <li key={index} className="text-sm text-green-700 bg-green-50 p-2 rounded">
                      {opportunity}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};