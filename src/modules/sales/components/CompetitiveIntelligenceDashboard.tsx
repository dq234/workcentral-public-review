import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useAI } from '@/hooks/useAI';
import { useWorkspace } from '@/hooks/useWorkspace';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Users, 
  DollarSign, 
  Target,
  Zap,
  Eye,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

interface Competitor {
  id: string;
  name: string;
  marketShare: number;
  strengths: string[];
  weaknesses: string[];
  pricing: {
    model: string;
    range: string;
    position: 'premium' | 'mid-market' | 'budget';
  };
  recentActivity: string[];
  threatLevel: 'high' | 'medium' | 'low';
  trend: 'up' | 'down' | 'stable';
}

interface MarketInsight {
  id: string;
  type: 'opportunity' | 'threat' | 'trend' | 'customer_feedback';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  urgency: 'immediate' | 'soon' | 'monitor';
  source: string;
  timestamp: string;
  actionItems: string[];
}

interface CompetitiveMetrics {
  winRate: number;
  averageDealSize: number;
  salesCycle: number;
  customerSatisfaction: number;
  marketPosition: number;
}

const CompetitiveIntelligenceDashboard: React.FC = () => {
  const { callAI, loading } = useAI();
  const { activeWorkspace } = useWorkspace();
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [metrics, setMetrics] = useState<CompetitiveMetrics | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    initializeData();
  }, [activeWorkspace]);

  const initializeData = async () => {
    // Initialize with mock data for demonstration
    setCompetitors([
      {
        id: '1',
        name: 'TechCorp Solutions',
        marketShare: 23,
        strengths: ['Strong enterprise presence', 'Advanced AI features', 'Global support'],
        weaknesses: ['High pricing', 'Complex setup', 'Limited SMB focus'],
        pricing: {
          model: 'Subscription',
          range: '$50-200/user/month',
          position: 'premium'
        },
        recentActivity: [
          'Launched new AI automation features',
          'Acquired startup for $50M',
          'Expanded to APAC markets'
        ],
        threatLevel: 'high',
        trend: 'up'
      },
      {
        id: '2',
        name: 'FlexiWork Pro',
        marketShare: 18,
        strengths: ['User-friendly interface', 'Competitive pricing', 'Fast implementation'],
        weaknesses: ['Limited customization', 'Basic reporting', 'No advanced AI'],
        pricing: {
          model: 'Freemium',
          range: '$15-75/user/month',
          position: 'mid-market'
        },
        recentActivity: [
          'Released mobile app update',
          'Partnership with Microsoft',
          'Added integration marketplace'
        ],
        threatLevel: 'medium',
        trend: 'stable'
      },
      {
        id: '3',
        name: 'BudgetSpace',
        marketShare: 12,
        strengths: ['Low cost', 'Quick deployment', 'Good for startups'],
        weaknesses: ['Limited features', 'Poor support', 'Scaling issues'],
        pricing: {
          model: 'Per-seat',
          range: '$5-25/user/month',
          position: 'budget'
        },
        recentActivity: [
          'Price reduction campaign',
          'Basic automation features',
          'Customer retention issues'
        ],
        threatLevel: 'low',
        trend: 'down'
      }
    ]);

    setInsights([
      {
        id: '1',
        type: 'opportunity',
        title: 'Market Gap in Mid-Market AI Solutions',
        description: 'Competitors are either too expensive (TechCorp) or lack AI features (FlexiWork). Opportunity to position as affordable AI-powered solution.',
        impact: 'high',
        urgency: 'immediate',
        source: 'Market Analysis',
        timestamp: new Date().toISOString(),
        actionItems: [
          'Develop AI-lite package for mid-market',
          'Create comparison content highlighting AI value',
          'Target FlexiWork Pro customers with AI demos'
        ]
      },
      {
        id: '2',
        type: 'threat',
        title: 'TechCorp Aggressive Expansion',
        description: 'TechCorp is heavily investing in market expansion and could threaten our enterprise accounts.',
        impact: 'high',
        urgency: 'soon',
        source: 'Industry Reports',
        timestamp: new Date().toISOString(),
        actionItems: [
          'Strengthen enterprise account relationships',
          'Accelerate product roadmap',
          'Prepare competitive battlecards'
        ]
      },
      {
        id: '3',
        type: 'trend',
        title: 'AI Automation Becoming Standard',
        description: 'Market trend shows AI automation moving from nice-to-have to must-have feature across all segments.',
        impact: 'medium',
        urgency: 'monitor',
        source: 'Customer Surveys',
        timestamp: new Date().toISOString(),
        actionItems: [
          'Highlight AI capabilities in all demos',
          'Create AI ROI calculator',
          'Develop AI success stories'
        ]
      }
    ]);

    setMetrics({
      winRate: 65,
      averageDealSize: 15000,
      salesCycle: 32,
      customerSatisfaction: 4.2,
      marketPosition: 78
    });
  };

  const refreshIntelligence = async () => {
    setIsRefreshing(true);
    try {
      const result = await callAI({
        module: 'sales',
        action: 'competitive_intelligence',
        data: { 
          competitors: competitors.map(c => c.name),
          industry: 'workspace_management',
          refreshType: 'full'
        },
        context: 'Generate updated competitive intelligence and market insights'
      });

      if (result?.result) {
        toast.success('Competitive intelligence updated');
        // In a real implementation, this would update the data from the AI response
      }
    } catch (error) {
      toast.error('Failed to refresh intelligence data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <span className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Competitive Intelligence</h2>
          <p className="text-muted-foreground">
            Real-time market insights and competitive analysis
          </p>
        </div>
        <Button onClick={refreshIntelligence} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Intelligence
        </Button>
      </div>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.winRate}%</div>
              <p className="text-xs text-muted-foreground">
                vs competitors
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Deal Size</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${metrics.averageDealSize.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                market leading
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sales Cycle</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.salesCycle} days</div>
              <p className="text-xs text-muted-foreground">
                15% faster than avg
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.customerSatisfaction}/5</div>
              <p className="text-xs text-muted-foreground">
                industry leading
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Market Position</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.marketPosition}%</div>
              <p className="text-xs text-muted-foreground">
                brand strength
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="competitors" className="space-y-4">
        <TabsList>
          <TabsTrigger value="competitors">Competitors</TabsTrigger>
          <TabsTrigger value="insights">Market Insights</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
        </TabsList>

        <TabsContent value="competitors" className="space-y-4">
          <div className="grid gap-6">
            {competitors.map((competitor) => (
              <Card key={competitor.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {competitor.name}
                      {getTrendIcon(competitor.trend)}
                    </CardTitle>
                    <Badge className={getThreatColor(competitor.threatLevel)}>
                      {competitor.threatLevel} threat
                    </Badge>
                  </div>
                  <CardDescription>
                    Market Share: {competitor.marketShare}% | {competitor.pricing.position} positioning
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-green-600 mb-2">Strengths</h4>
                      <ul className="space-y-1">
                        {competitor.strengths.map((strength, index) => (
                          <li key={index} className="text-sm">• {strength}</li>
                        ))}
                      </ul>
                      
                      <h4 className="font-semibold text-red-600 mt-4 mb-2">Weaknesses</h4>
                      <ul className="space-y-1">
                        {competitor.weaknesses.map((weakness, index) => (
                          <li key={index} className="text-sm">• {weakness}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Recent Activity</h4>
                      <ul className="space-y-1">
                        {competitor.recentActivity.map((activity, index) => (
                          <li key={index} className="text-sm">• {activity}</li>
                        ))}
                      </ul>
                      
                      <div className="mt-4 p-3 bg-muted rounded-lg">
                        <h5 className="font-medium">Pricing</h5>
                        <p className="text-sm text-muted-foreground">
                          {competitor.pricing.model}: {competitor.pricing.range}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Market Share</span>
                      <span className="text-sm">{competitor.marketShare}%</span>
                    </div>
                    <Progress value={competitor.marketShare} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4">
            {insights.map((insight) => (
              <Card key={insight.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className={`text-lg ${getImpactColor(insight.impact)}`}>
                      {insight.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{insight.type}</Badge>
                      <Badge variant="secondary">{insight.urgency}</Badge>
                    </div>
                  </div>
                  <CardDescription>{insight.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-2">Recommended Actions</h4>
                      <ul className="space-y-1">
                        {insight.actionItems.map((action, index) => (
                          <li key={index} className="text-sm">• {action}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Source: {insight.source}</span>
                      <span>{new Date(insight.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Market Opportunities</CardTitle>
                <CardDescription>
                  Identified growth opportunities based on competitive analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold">Mid-Market AI Gap</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      $2.5B opportunity in AI-powered solutions for mid-market companies
                    </p>
                    <Badge className="mt-2" variant="secondary">High Priority</Badge>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold">SMB Market Expansion</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Underserved SMB segment with simplified offering potential
                    </p>
                    <Badge className="mt-2" variant="secondary">Medium Priority</Badge>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold">Industry Vertical Focus</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Healthcare and fintech sectors showing strong demand signals
                    </p>
                    <Badge className="mt-2" variant="secondary">High Priority</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-amber-600">Competitive Threats</CardTitle>
                <CardDescription>
                  Monitor these areas for competitive challenges
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <h4 className="font-semibold">TechCorp Price War</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Potential aggressive pricing to gain market share
                    </p>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <h4 className="font-semibold">Feature Parity Race</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Competitors rapidly adding similar AI features
                    </p>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <h4 className="font-semibold">New Entrant Risk</h4>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Well-funded startups targeting niche segments
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompetitiveIntelligenceDashboard;