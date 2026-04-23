import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  AlertTriangle,
  CheckCircle,
  Star,
  Brain,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  Award,
  Zap,
  Heart,
  MessageSquare,
  ThumbsUp,
  ArrowRight,
  Download,
  Calendar,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExecutiveMetric {
  name: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'stable';
  impact: 'positive' | 'negative' | 'neutral';
  target?: string | number;
  category: 'revenue' | 'retention' | 'performance' | 'satisfaction';
}

interface AIInsight {
  id: string;
  type: 'revenue_impact' | 'retention_risk' | 'opportunity' | 'performance_trend';
  title: string;
  description: string;
  impact: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  financialImpact?: number;
  recommendation: string;
  timeline: string;
  category: string;
}

interface CustomerJourneyInsight {
  stage: string;
  customerCount: number;
  avgResolutionTime: number;
  satisfactionScore: number;
  conversionRate: number;
  revenueImpact: number;
  issues: string[];
  opportunities: string[];
}

interface ProductFeedbackInsight {
  feature: string;
  mentionCount: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  priority: 'high' | 'medium' | 'low';
  category: 'feature_request' | 'bug_report' | 'improvement' | 'praise';
  avgSatisfactionImpact: number;
  estimatedDevelopmentDays: number;
  potentialRevenueImpact: number;
}

export const ExecutiveAIInsightsDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<'overview' | 'revenue' | 'retention' | 'feedback'>('overview');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const executiveMetrics: ExecutiveMetric[] = [
    {
      name: 'Support-Driven Revenue',
      value: '$2.4M',
      change: '+18%',
      trend: 'up',
      impact: 'positive',
      target: '$2.8M',
      category: 'revenue'
    },
    {
      name: 'Customer Lifetime Value',
      value: '$45,600',
      change: '+12%',
      trend: 'up',
      impact: 'positive',
      target: '$50,000',
      category: 'revenue'
    },
    {
      name: 'Churn Prevention Rate',
      value: '94%',
      change: '+8%',
      trend: 'up',
      impact: 'positive',
      target: '95%',
      category: 'retention'
    },
    {
      name: 'Revenue at Risk',
      value: '$180K',
      change: '-25%',
      trend: 'down',
      impact: 'positive',
      target: '$100K',
      category: 'retention'
    },
    {
      name: 'First Contact Resolution',
      value: '89%',
      change: '+5%',
      trend: 'up',
      impact: 'positive',
      target: '92%',
      category: 'performance'
    },
    {
      name: 'Net Promoter Score',
      value: 78,
      change: '+12',
      trend: 'up',
      impact: 'positive',
      target: 85,
      category: 'satisfaction'
    }
  ];

  const aiInsights: AIInsight[] = [
    {
      id: 'insight-001',
      type: 'revenue_impact',
      title: 'Upsell Opportunity Identified',
      description: 'AI detected 47 enterprise customers likely to upgrade services based on support interaction patterns and usage metrics.',
      impact: 'high',
      confidence: 89,
      financialImpact: 340000,
      recommendation: 'Deploy targeted upsell campaign focusing on virtual office expansion and premium support features.',
      timeline: 'Immediate action recommended',
      category: 'Revenue Growth'
    },
    {
      id: 'insight-002',
      type: 'retention_risk',
      title: 'Critical Churn Risk Alert',
      description: 'High-value customers showing engagement decline and negative sentiment spikes. Combined value at risk: $180K ARR.',
      impact: 'critical',
      confidence: 94,
      financialImpact: -180000,
      recommendation: 'Immediate executive intervention with personalized retention strategy and service recovery plan.',
      timeline: 'Action needed within 24 hours',
      category: 'Customer Retention'
    },
    {
      id: 'insight-003',
      type: 'performance_trend',
      title: 'AI-Driven Efficiency Gains',
      description: 'New AI routing and auto-resolution features driving 23% improvement in resolution times and 15% cost reduction.',
      impact: 'high',
      confidence: 96,
      financialImpact: 125000,
      recommendation: 'Expand AI implementation to remaining support channels and promote success metrics to stakeholders.',
      timeline: 'Continue current trajectory',
      category: 'Operational Excellence'
    },
    {
      id: 'insight-004',
      type: 'opportunity',
      title: 'Premium Support Demand Signal',
      description: 'Growing demand for white-glove support among enterprise segments. 34 inquiries about dedicated support in past 30 days.',
      impact: 'medium',
      confidence: 82,
      financialImpact: 280000,
      recommendation: 'Develop premium support tier with dedicated account managers and SLA guarantees.',
      timeline: 'Plan for Q2 launch',
      category: 'Product Development'
    }
  ];

  const customerJourneyInsights: CustomerJourneyInsight[] = [
    {
      stage: 'Onboarding',
      customerCount: 247,
      avgResolutionTime: 2.3,
      satisfactionScore: 92,
      conversionRate: 94,
      revenueImpact: 45000,
      issues: ['Documentation clarity', 'Setup complexity'],
      opportunities: ['Guided setup wizard', 'Video tutorials']
    },
    {
      stage: 'Growth',
      customerCount: 892,
      avgResolutionTime: 4.1,
      satisfactionScore: 87,
      conversionRate: 78,
      revenueImpact: 156000,
      issues: ['Feature discovery', 'Billing questions'],
      opportunities: ['Proactive feature education', 'Usage optimization']
    },
    {
      stage: 'Expansion',
      customerCount: 156,
      avgResolutionTime: 6.2,
      satisfactionScore: 84,
      conversionRate: 67,
      revenueImpact: 89000,
      issues: ['Integration complexity', 'Pricing concerns'],
      opportunities: ['Technical consultation', 'Custom pricing']
    },
    {
      stage: 'Renewal',
      customerCount: 234,
      avgResolutionTime: 8.5,
      satisfactionScore: 79,
      conversionRate: 91,
      revenueImpact: 67000,
      issues: ['Value demonstration', 'Competitive pressure'],
      opportunities: ['ROI reporting', 'Loyalty programs']
    }
  ];

  const productFeedbackInsights: ProductFeedbackInsight[] = [
    {
      feature: 'Mobile App Enhancement',
      mentionCount: 127,
      sentiment: 'negative',
      priority: 'high',
      category: 'feature_request',
      avgSatisfactionImpact: -15,
      estimatedDevelopmentDays: 45,
      potentialRevenueImpact: 180000
    },
    {
      feature: 'Advanced Reporting Dashboard',
      mentionCount: 89,
      sentiment: 'positive',
      priority: 'high',
      category: 'feature_request',
      avgSatisfactionImpact: 12,
      estimatedDevelopmentDays: 60,
      potentialRevenueImpact: 220000
    },
    {
      feature: 'API Rate Limiting Issues',
      mentionCount: 67,
      sentiment: 'negative',
      priority: 'high',
      category: 'bug_report',
      avgSatisfactionImpact: -22,
      estimatedDevelopmentDays: 15,
      potentialRevenueImpact: -95000
    },
    {
      feature: 'Real-time Notifications',
      mentionCount: 45,
      sentiment: 'positive',
      priority: 'medium',
      category: 'improvement',
      avgSatisfactionImpact: 8,
      estimatedDevelopmentDays: 30,
      potentialRevenueImpact: 85000
    }
  ];

  const getMetricIcon = (category: string) => {
    switch (category) {
      case 'revenue':
        return <DollarSign className="h-5 w-5 text-green-600" />;
      case 'retention':
        return <Heart className="h-5 w-5 text-pink-600" />;
      case 'performance':
        return <Target className="h-5 w-5 text-blue-600" />;
      case 'satisfaction':
        return <Star className="h-5 w-5 text-orange-600" />;
      default:
        return <BarChart3 className="h-5 w-5 text-gray-600" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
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
      case 'negative':
        return 'text-red-600 bg-red-50';
      case 'neutral':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Executive Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {executiveMetrics.map((metric, index) => (
          <Card key={index} className="border-2 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getMetricIcon(metric.category)}
                  <span className="text-sm font-medium text-muted-foreground">{metric.name}</span>
                </div>
                <div className={cn(
                  'flex items-center gap-1 text-xs px-2 py-1 rounded',
                  metric.impact === 'positive' ? 'bg-green-100 text-green-800' :
                  metric.impact === 'negative' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                )}>
                  {metric.trend === 'up' ? <TrendingUp className="h-3 w-3" /> :
                   metric.trend === 'down' ? <TrendingDown className="h-3 w-3" /> :
                   <Activity className="h-3 w-3" />}
                  {metric.change}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-2xl font-bold">{metric.value}</div>
                {metric.target && (
                  <div className="text-xs text-muted-foreground">
                    Target: {metric.target}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Critical AI Insights */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            Critical AI Insights
          </h3>
          <Button size="sm" variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {aiInsights.filter(insight => insight.impact === 'critical' || insight.impact === 'high').map((insight) => (
            <Card key={insight.id} className="border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getImpactColor(insight.impact)}>
                          {insight.impact}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {insight.confidence}% confidence
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {insight.category}
                        </Badge>
                      </div>
                      <h4 className="font-semibold text-foreground mb-1">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
                    </div>
                  </div>

                  {insight.financialImpact && (
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">Financial Impact</span>
                      </div>
                      <div className={cn(
                        'text-lg font-bold',
                        insight.financialImpact > 0 ? 'text-green-600' : 'text-red-600'
                      )}>
                        {insight.financialImpact > 0 ? '+' : ''}{formatCurrency(insight.financialImpact)}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="text-sm font-medium">AI Recommendation:</div>
                    <p className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                      {insight.recommendation}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {insight.timeline}
                    </div>
                    <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600">
                      Take Action <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCustomerJourney = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Users className="h-5 w-5 text-blue-600" />
        Customer Journey Analytics
      </h3>

      <div className="grid gap-4">
        {customerJourneyInsights.map((stage, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-lg">{stage.stage}</h4>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline">{stage.customerCount} customers</Badge>
                    <Badge className="bg-green-100 text-green-800">
                      {stage.conversionRate}% conversion
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stage.avgResolutionTime}h</div>
                    <div className="text-xs text-muted-foreground">Avg Resolution</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stage.satisfactionScore}%</div>
                    <div className="text-xs text-muted-foreground">Satisfaction</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{stage.conversionRate}%</div>
                    <div className="text-xs text-muted-foreground">Conversion</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(stage.revenueImpact)}</div>
                    <div className="text-xs text-muted-foreground">Revenue Impact</div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-red-700">Key Issues:</div>
                    <div className="space-y-1">
                      {stage.issues.map((issue, idx) => (
                        <div key={idx} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                          {issue}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-green-700">Opportunities:</div>
                    <div className="space-y-1">
                      {stage.opportunities.map((opp, idx) => (
                        <div key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                          {opp}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderProductFeedback = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-orange-600" />
        Product Feedback Intelligence
      </h3>

      <div className="space-y-4">
        {productFeedbackInsights.map((feedback, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{feedback.feature}</h4>
                      <Badge className={getSentimentColor(feedback.sentiment)}>
                        {feedback.sentiment}
                      </Badge>
                      <Badge variant="outline" className={cn(
                        'text-xs',
                        feedback.priority === 'high' ? 'border-red-500 text-red-700' :
                        feedback.priority === 'medium' ? 'border-orange-500 text-orange-700' :
                        'border-blue-500 text-blue-700'
                      )}>
                        {feedback.priority} priority
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {feedback.mentionCount} mentions • {feedback.category.replace('_', ' ')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Satisfaction Impact:</div>
                    <div className={cn(
                      'font-semibold',
                      feedback.avgSatisfactionImpact > 0 ? 'text-green-600' : 'text-red-600'
                    )}>
                      {feedback.avgSatisfactionImpact > 0 ? '+' : ''}{feedback.avgSatisfactionImpact}%
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Development Time:</div>
                    <div className="font-semibold">{feedback.estimatedDevelopmentDays} days</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Revenue Impact:</div>
                    <div className={cn(
                      'font-semibold',
                      feedback.potentialRevenueImpact > 0 ? 'text-green-600' : 'text-red-600'
                    )}>
                      {formatCurrency(feedback.potentialRevenueImpact)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">ROI Score:</div>
                    <div className="font-semibold text-blue-600">
                      {Math.round(feedback.potentialRevenueImpact / (feedback.estimatedDevelopmentDays * 1000))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline">
                    View Detailed Analysis <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          Executive AI Insights Dashboard
        </h2>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'overview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('overview')}
          >
            Overview
          </Button>
          <Button
            variant={activeView === 'revenue' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('revenue')}
          >
            Revenue Impact
          </Button>
          <Button
            variant={activeView === 'retention' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('retention')}
          >
            Customer Journey
          </Button>
          <Button
            variant={activeView === 'feedback' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('feedback')}
          >
            Product Feedback
          </Button>
        </div>
      </div>

      {activeView === 'overview' && renderOverview()}
      {activeView === 'retention' && renderCustomerJourney()}
      {activeView === 'feedback' && renderProductFeedback()}
    </div>
  );
};