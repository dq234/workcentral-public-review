import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  MessageCircle,
  Clock,
  Star,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface AIInsightData {
  leadScore: number;
  customerAnalysis: {
    messageCount: number;
    responseTime: number;
    sentiment: 'positive' | 'negative' | 'neutral';
    intent: string;
    engagementLevel: number;
    conversationLength: number;
    keywords: string[];
    customerJourneyStage: string;
  };
  businessInsights: {
    type: string;
    message: string;
    action: string;
  }[];
  aiMetrics: {
    confidence: number;
    responseTime: number;
    conversationStage: string;
  };
}

interface AICustomerInsightsProps {
  insights: AIInsightData;
}

const AICustomerInsights: React.FC<AICustomerInsightsProps> = ({
  insights
}) => {
  const { leadScore, customerAnalysis, businessInsights, aiMetrics } = insights;
  const getLeadScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <Star className="h-4 w-4 text-green-600" />;
      case 'negative': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <MessageCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'high_value_lead': return <Target className="h-4 w-4 text-green-600" />;
      case 'ready_to_buy': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'engagement_decline': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default: return <Brain className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Lead Score Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            Lead Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-2xl font-bold ${getLeadScoreColor(leadScore)}`}>
              {leadScore}
            </span>
            <Badge variant={leadScore >= 80 ? "default" : leadScore >= 60 ? "secondary" : "destructive"}>
              {leadScore >= 80 ? "Hot" : leadScore >= 60 ? "Warm" : "Cold"}
            </Badge>
          </div>
          <Progress value={leadScore} className="h-2" />
        </CardContent>
      </Card>

      {/* Customer Analysis */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Customer Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Messages</p>
              <p className="font-semibold">{customerAnalysis.messageCount}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Journey Stage</p>
              <Badge variant="outline" className="text-xs">
                {customerAnalysis.customerJourneyStage}
              </Badge>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getSentimentIcon(customerAnalysis.sentiment)}
              <span className="text-sm capitalize">{customerAnalysis.sentiment}</span>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Intent</p>
              <p className="text-sm font-medium capitalize">{customerAnalysis.intent}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-1">Engagement Level</p>
            <Progress value={customerAnalysis.engagementLevel * 100} className="h-2" />
          </div>

          {customerAnalysis.keywords.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Keywords</p>
              <div className="flex flex-wrap gap-1">
                {customerAnalysis.keywords.map((keyword, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Insights */}
      {businessInsights.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Business Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {businessInsights.map((insight, index) => (
              <div key={index} className="flex items-start gap-2 p-2 rounded-lg bg-muted/30">
                {getInsightIcon(insight.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{insight.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Recommended: {insight.action.replace('_', ' ')}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* AI Metrics */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="h-4 w-4" />
            AI Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Confidence</span>
            <span className="text-sm font-medium">{Math.round(aiMetrics.confidence * 100)}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Response Time</span>
            <span className="text-sm font-medium">{aiMetrics.responseTime}ms</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Stage</span>
            <Badge variant="outline" className="text-xs">
              {aiMetrics.conversationStage}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AICustomerInsights;