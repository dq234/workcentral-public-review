import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Bot, 
  Brain, 
  TrendingDown, 
  AlertTriangle, 
  Target, 
  Zap, 
  Users, 
  MessageSquare, 
  Shield, 
  Lightbulb,
  Heart,
  DollarSign,
  Clock,
  CheckCircle,
  ArrowRight,
  BarChart3,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProactiveAlert {
  id: string;
  type: 'churn_risk' | 'sentiment_alert' | 'escalation_prediction' | 'satisfaction_drop';
  customer: string;
  customerId: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  suggestedActions: string[];
  predictedOutcome: string;
  timeline: string;
  aiRecommendation: string;
}

interface SentimentInsight {
  customer: string;
  currentSentiment: 'positive' | 'neutral' | 'negative' | 'critical';
  sentimentScore: number;
  sentimentTrend: 'improving' | 'stable' | 'declining';
  keyIssues: string[];
  satisfactionPrediction: number;
  churnRisk: number;
  lastInteraction: string;
}

interface AutoResolutionDraft {
  ticketId: string;
  customer: string;
  issue: string;
  confidence: number;
  draftResponse: string;
  estimatedSatisfaction: number;
  suggestedTone: 'formal' | 'friendly' | 'empathetic' | 'technical';
  requiresHumanReview: boolean;
  escalationRecommendation?: string;
}

export const AIProactiveSupportDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<'alerts' | 'sentiment' | 'drafts' | 'analytics'>('alerts');

  const proactiveAlerts: ProactiveAlert[] = [
    {
      id: 'alert-001',
      type: 'churn_risk',
      customer: 'TechCorp Solutions',
      customerId: 'CUST-5847',
      title: 'High Churn Risk Detected',
      description: 'Customer engagement dropped 65% in last 30 days. Multiple unresolved billing issues.',
      severity: 'critical',
      confidence: 94,
      suggestedActions: [
        'Schedule immediate executive call',
        'Offer billing audit',
        'Assign dedicated account manager'
      ],
      predictedOutcome: '87% likelihood of churn within 60 days',
      timeline: 'Action needed within 24 hours',
      aiRecommendation: 'Proactive outreach with billing resolution and service enhancement proposal'
    },
    {
      id: 'alert-002',
      type: 'sentiment_alert',
      customer: 'StartupHub Inc',
      customerId: 'CUST-2934',
      title: 'Negative Sentiment Spike',
      description: 'Customer satisfaction dropped from 92% to 34% after recent service interruption.',
      severity: 'high',
      confidence: 89,
      suggestedActions: [
        'Send personalized apology',
        'Offer service credit',
        'Provide detailed incident report'
      ],
      predictedOutcome: 'Can recover to 85% satisfaction with proper intervention',
      timeline: 'Respond within 4 hours',
      aiRecommendation: 'Empathetic communication with concrete compensation and prevention measures'
    },
    {
      id: 'alert-003',
      type: 'escalation_prediction',
      customer: 'Global Enterprises Ltd',
      customerId: 'CUST-7821',
      title: 'Escalation Risk',
      description: 'Complex technical issue showing patterns similar to previous escalations.',
      severity: 'medium',
      confidence: 76,
      suggestedActions: [
        'Assign senior technical specialist',
        'Create detailed action plan',
        'Set up daily progress calls'
      ],
      predictedOutcome: '23% chance of executive escalation',
      timeline: 'Monitor closely over next 48 hours',
      aiRecommendation: 'Preemptive escalation to technical lead with detailed communication plan'
    }
  ];

  const sentimentInsights: SentimentInsight[] = [
    {
      customer: 'InnovateTech Corp',
      currentSentiment: 'positive',
      sentimentScore: 87,
      sentimentTrend: 'improving',
      keyIssues: [],
      satisfactionPrediction: 92,
      churnRisk: 8,
      lastInteraction: '2 hours ago'
    },
    {
      customer: 'TechCorp Solutions',
      currentSentiment: 'critical',
      sentimentScore: 23,
      sentimentTrend: 'declining',
      keyIssues: ['Billing disputes', 'Service interruptions', 'Poor communication'],
      satisfactionPrediction: 15,
      churnRisk: 87,
      lastInteraction: '6 hours ago'
    },
    {
      customer: 'StartupHub Inc',
      currentSentiment: 'negative',
      sentimentScore: 34,
      sentimentTrend: 'declining',
      keyIssues: ['Service downtime', 'Delayed responses'],
      satisfactionPrediction: 45,
      churnRisk: 62,
      lastInteraction: '1 hour ago'
    }
  ];

  const autoResolutionDrafts: AutoResolutionDraft[] = [
    {
      ticketId: 'TKT-8947',
      customer: 'SmallBiz Solutions',
      issue: 'Password reset for virtual office portal',
      confidence: 96,
      draftResponse: 'Hi there! I understand you need help resetting your virtual office portal password. I\'ve sent a secure reset link to your registered email address. Please check your inbox (and spam folder) for the reset instructions. If you need immediate access, I can also arrange a verification call. Is there anything else I can help you with today?',
      estimatedSatisfaction: 94,
      suggestedTone: 'friendly',
      requiresHumanReview: false
    },
    {
      ticketId: 'TKT-8948',
      customer: 'Enterprise Global',
      issue: 'Complex billing reconciliation request',
      confidence: 67,
      draftResponse: 'Thank you for contacting us regarding your billing reconciliation. I understand this involves multiple service lines and custom pricing. Given the complexity of your account structure, I\'ve escalated this to our Enterprise Billing Specialist who will conduct a comprehensive review and provide a detailed reconciliation report within 24 hours.',
      estimatedSatisfaction: 78,
      suggestedTone: 'formal',
      requiresHumanReview: true,
      escalationRecommendation: 'Assign to Enterprise Billing team with priority flag'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500 text-white';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'medium':
        return 'bg-yellow-500 text-white';
      case 'low':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-emerald-600 bg-emerald-50';
      case 'neutral':
        return 'text-blue-600 bg-blue-50';
      case 'negative':
        return 'text-orange-600 bg-orange-50';
      case 'critical':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const renderProactiveAlerts = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Proactive Support Alerts
        </h3>
        <Button size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      <div className="space-y-3">
        {proactiveAlerts.map((alert) => (
          <Card key={alert.id} className="border-l-4 border-l-orange-500 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {alert.confidence}% confidence
                      </Badge>
                      <span className="text-sm text-muted-foreground">#{alert.customerId}</span>
                    </div>
                    <h4 className="font-semibold text-foreground mb-1">{alert.title}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                    <div className="text-sm font-medium text-blue-700">{alert.customer}</div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-800">AI Analysis</span>
                  </div>
                  <div className="text-sm text-purple-700 mb-2">{alert.aiRecommendation}</div>
                  <div className="text-xs text-purple-600">
                    <strong>Predicted outcome:</strong> {alert.predictedOutcome}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">Suggested Actions:</div>
                  <div className="flex flex-wrap gap-2">
                    {alert.suggestedActions.map((action, index) => (
                      <Button key={index} variant="outline" size="sm" className="text-xs">
                        <Zap className="h-3 w-3 mr-1" />
                        {action}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {alert.timeline}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                    <Button size="sm" className="bg-gradient-to-r from-orange-600 to-red-600">
                      Take Action
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderSentimentAnalysis = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Heart className="h-5 w-5 text-pink-600" />
        Customer Sentiment & Churn Analysis
      </h3>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        {sentimentInsights.map((insight, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">{insight.customer}</h4>
                  <Badge className={getSentimentColor(insight.currentSentiment)}>
                    {insight.currentSentiment}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sentiment Score:</span>
                      <span className="font-medium">{insight.sentimentScore}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Satisfaction Prediction:</span>
                      <span className="font-medium text-blue-600">{insight.satisfactionPrediction}%</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Churn Risk:</span>
                      <span className={cn(
                        'font-medium',
                        insight.churnRisk > 70 ? 'text-red-600' :
                        insight.churnRisk > 40 ? 'text-orange-600' : 'text-green-600'
                      )}>
                        {insight.churnRisk}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Contact:</span>
                      <span className="font-medium">{insight.lastInteraction}</span>
                    </div>
                  </div>
                </div>

                {insight.keyIssues.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Key Issues:</div>
                    <div className="flex flex-wrap gap-1">
                      {insight.keyIssues.map((issue, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {issue}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className={cn(
                    'text-xs px-2 py-1 rounded',
                    insight.sentimentTrend === 'improving' ? 'bg-green-100 text-green-800' :
                    insight.sentimentTrend === 'declining' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  )}>
                    Trend: {insight.sentimentTrend}
                  </div>
                  <Button size="sm" variant="outline">
                    View Details <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAutoResolutionDrafts = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Bot className="h-5 w-5 text-blue-600" />
        Auto-Generated Resolution Drafts
      </h3>

      <div className="space-y-3">
        {autoResolutionDrafts.map((draft) => (
          <Card key={draft.ticketId} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono text-sm text-muted-foreground">{draft.ticketId}</span>
                      <Badge variant="outline" className="text-xs">
                        {draft.confidence}% confidence
                      </Badge>
                      <Badge className={cn(
                        'text-xs',
                        draft.requiresHumanReview ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                      )}>
                        {draft.requiresHumanReview ? 'Review Required' : 'Auto-Approved'}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-foreground mb-1">{draft.customer}</h4>
                    <p className="text-sm text-muted-foreground">{draft.issue}</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg border">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">AI-Generated Response</span>
                    <Badge variant="outline" className="text-xs">
                      {draft.suggestedTone}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">
                    {draft.draftResponse}
                  </p>
                </div>

                {draft.escalationRecommendation && (
                  <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-800">Escalation Recommended</span>
                    </div>
                    <p className="text-sm text-orange-700">{draft.escalationRecommendation}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="text-xs text-muted-foreground">
                    Estimated satisfaction: {draft.estimatedSatisfaction}%
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Edit Draft
                    </Button>
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Send Response
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <BarChart3 className="h-5 w-5 text-green-600" />
        AI Support Analytics
      </h3>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Proactive Alerts</p>
                <p className="text-2xl font-bold">23</p>
                <p className="text-xs text-orange-600">3 critical</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Sentiment</p>
                <p className="text-2xl font-bold">78%</p>
                <p className="text-xs text-green-600">+5% this week</p>
              </div>
              <Heart className="h-8 w-8 text-pink-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Auto-Resolutions</p>
                <p className="text-2xl font-bold">89%</p>
                <p className="text-xs text-blue-600">547 this week</p>
              </div>
              <Bot className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Churn Prevention</p>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-green-600">$45K saved</p>
              </div>
              <Target className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          AI-First Proactive Support
        </h2>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'alerts' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('alerts')}
          >
            Proactive Alerts
          </Button>
          <Button
            variant={activeView === 'sentiment' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('sentiment')}
          >
            Sentiment Analysis
          </Button>
          <Button
            variant={activeView === 'drafts' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('drafts')}
          >
            Auto Drafts
          </Button>
          <Button
            variant={activeView === 'analytics' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('analytics')}
          >
            Analytics
          </Button>
        </div>
      </div>

      {activeView === 'alerts' && renderProactiveAlerts()}
      {activeView === 'sentiment' && renderSentimentAnalysis()}
      {activeView === 'drafts' && renderAutoResolutionDrafts()}
      {activeView === 'analytics' && renderAnalytics()}
    </div>
  );
};