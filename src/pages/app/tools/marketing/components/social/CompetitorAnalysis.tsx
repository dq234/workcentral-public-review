import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  MessageSquare, 
  Heart, 
  Share2, 
  Eye, 
  Target,
  Plus,
  Search,
  BarChart3,
  AlertTriangle
} from 'lucide-react';

interface Competitor {
  id: string;
  name: string;
  handle: string;
  platform: string;
  followers: number;
  following: number;
  posts: number;
  engagement_rate: number;
  avg_likes: number;
  avg_shares: number;
  avg_comments: number;
  growth_rate: number;
  posting_frequency: number;
  top_hashtags: string[];
  recent_performance: number[];
}

interface BenchmarkMetric {
  metric: string;
  your_value: number;
  competitor_avg: number;
  industry_avg: number;
  performance: 'above' | 'below' | 'average';
}

const CompetitorAnalysis: React.FC = () => {
  const [competitors, setCompetitors] = useState<Competitor[]>([
    {
      id: '1',
      name: 'TechCorp Inc',
      handle: '@techcorp',
      platform: 'twitter',
      followers: 45200,
      following: 1250,
      posts: 2340,
      engagement_rate: 4.8,
      avg_likes: 125,
      avg_shares: 23,
      avg_comments: 15,
      growth_rate: 12.5,
      posting_frequency: 5.2,
      top_hashtags: ['#tech', '#innovation', '#AI', '#startup'],
      recent_performance: [3.2, 4.1, 4.8, 5.2, 4.9, 4.6, 4.8]
    },
    {
      id: '2',
      name: 'InnovateLabs',
      handle: '@innovatelabs',
      platform: 'linkedin',
      followers: 28900,
      following: 890,
      posts: 1820,
      engagement_rate: 6.2,
      avg_likes: 89,
      avg_shares: 34,
      avg_comments: 28,
      growth_rate: 18.3,
      posting_frequency: 3.8,
      top_hashtags: ['#innovation', '#B2B', '#leadership', '#growth'],
      recent_performance: [5.1, 5.8, 6.2, 6.7, 6.4, 6.1, 6.2]
    }
  ]);

  const [benchmarks, setBenchmarks] = useState<BenchmarkMetric[]>([
    { metric: 'Engagement Rate', your_value: 4.2, competitor_avg: 5.5, industry_avg: 3.8, performance: 'average' },
    { metric: 'Follower Growth', your_value: 8.5, competitor_avg: 15.4, industry_avg: 12.2, performance: 'below' },
    { metric: 'Posting Frequency', your_value: 6.2, competitor_avg: 4.5, industry_avg: 5.1, performance: 'above' },
    { metric: 'Response Time', your_value: 2.1, competitor_avg: 4.8, industry_avg: 6.2, performance: 'above' },
    { metric: 'Share Rate', your_value: 1.8, competitor_avg: 2.3, industry_avg: 1.5, performance: 'average' }
  ]);

  const [newCompetitor, setNewCompetitor] = useState({ name: '', handle: '', platform: 'twitter' });

  const addCompetitor = () => {
    if (!newCompetitor.name || !newCompetitor.handle) return;
    
    const competitor: Competitor = {
      id: Date.now().toString(),
      name: newCompetitor.name,
      handle: newCompetitor.handle,
      platform: newCompetitor.platform,
      followers: 0,
      following: 0,
      posts: 0,
      engagement_rate: 0,
      avg_likes: 0,
      avg_shares: 0,
      avg_comments: 0,
      growth_rate: 0,
      posting_frequency: 0,
      top_hashtags: [],
      recent_performance: Array.from({ length: 7 }, () => 0)
    };

    setCompetitors([...competitors, competitor]);
    setNewCompetitor({ name: '', handle: '', platform: 'twitter' });
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'above': return 'text-green-600';
      case 'below': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'above': return <TrendingUp className="h-4 w-4" />;
      case 'below': return <TrendingDown className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const competitorEngagementData = {
    labels: competitors.map(c => c.name),
    datasets: [
      {
        label: 'Engagement Rate %',
        data: competitors.map(c => c.engagement_rate),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      }
    ]
  };

  const followerGrowthData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: competitors.map((competitor, index) => ({
      label: competitor.name,
      data: competitor.recent_performance,
      borderColor: `hsl(${index * 120}, 70%, 50%)`,
      backgroundColor: `hsla(${index * 120}, 70%, 50%, 0.1)`,
      tension: 0.4
    }))
  };

  const marketShareData = {
    labels: competitors.map(c => c.name).concat(['Your Brand']),
    datasets: [
      {
        data: competitors.map(c => c.followers).concat([35000]),
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#8b5cf6'
        ]
      }
    ]
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
          <TabsTrigger value="content">Content Analysis</TabsTrigger>
          <TabsTrigger value="gaps">Gap Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Add Competitor */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add Competitor
              </CardTitle>
              <CardDescription>Monitor your competitors' social media performance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Input
                  placeholder="Company name"
                  value={newCompetitor.name}
                  onChange={(e) => setNewCompetitor({...newCompetitor, name: e.target.value})}
                />
                <Input
                  placeholder="@handle"
                  value={newCompetitor.handle}
                  onChange={(e) => setNewCompetitor({...newCompetitor, handle: e.target.value})}
                />
                <select
                  className="px-3 py-2 rounded-md border border-input bg-background"
                  value={newCompetitor.platform}
                  onChange={(e) => setNewCompetitor({...newCompetitor, platform: e.target.value})}
                >
                  <option value="twitter">Twitter</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                </select>
                <Button onClick={addCompetitor}>
                  <Search className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Competitor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitors.map((competitor) => (
              <Card key={competitor.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{competitor.name}</CardTitle>
                      <CardDescription>{competitor.handle} • {competitor.platform}</CardDescription>
                    </div>
                    <Badge variant="outline" className="capitalize">{competitor.platform}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-primary">{(competitor.followers / 1000).toFixed(1)}K</div>
                      <div className="text-sm text-muted-foreground">Followers</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">{competitor.engagement_rate.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Engagement</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-primary">{competitor.growth_rate.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Growth</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Posting Frequency</span>
                      <span>{competitor.posting_frequency.toFixed(1)}/week</span>
                    </div>
                    <Progress value={(competitor.posting_frequency / 10) * 100} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Top Hashtags</div>
                    <div className="flex flex-wrap gap-1">
                      {competitor.top_hashtags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {competitor.avg_likes}
                    </div>
                    <div className="flex items-center gap-1">
                      <Share2 className="h-3 w-3" />
                      {competitor.avg_shares}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {competitor.avg_comments}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Engagement Rate Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Bar data={competitorEngagementData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Share by Followers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Doughnut data={marketShareData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="benchmarks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Benchmarks</CardTitle>
              <CardDescription>Compare your performance against competitors and industry standards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {benchmarks.map((benchmark, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={getPerformanceColor(benchmark.performance)}>
                          {getPerformanceIcon(benchmark.performance)}
                        </div>
                        <span className="font-medium">{benchmark.metric}</span>
                      </div>
                      <Badge className={`${getPerformanceColor(benchmark.performance)} border-current`} variant="outline">
                        {benchmark.performance}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Your Value</div>
                        <div className="text-lg font-semibold text-primary">{benchmark.your_value.toFixed(1)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Competitor Avg</div>
                        <div className="text-lg font-semibold">{benchmark.competitor_avg.toFixed(1)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Industry Avg</div>
                        <div className="text-lg font-semibold">{benchmark.industry_avg.toFixed(1)}</div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <Progress 
                        value={(benchmark.your_value / Math.max(benchmark.competitor_avg, benchmark.industry_avg)) * 100} 
                        className="h-2" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weekly Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Line data={followerGrowthData} options={{ responsive: true, maintainAspectRatio: false }} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Content Strategy Analysis</CardTitle>
              <CardDescription>Analyze competitor content strategies and identify opportunities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Top Performing Content Types</h4>
                  <div className="space-y-3">
                    {[
                      { type: 'Video Content', performance: 85, trend: 'up' },
                      { type: 'Infographics', performance: 72, trend: 'up' },
                      { type: 'User-Generated Content', performance: 68, trend: 'stable' },
                      { type: 'Behind-the-Scenes', performance: 55, trend: 'down' },
                      { type: 'Product Announcements', performance: 48, trend: 'down' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{item.type}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={item.performance} className="w-20 h-2" />
                          <span className="text-xs text-muted-foreground">{item.performance}%</span>
                          {item.trend === 'up' ? (
                            <TrendingUp className="h-3 w-3 text-green-600" />
                          ) : item.trend === 'down' ? (
                            <TrendingDown className="h-3 w-3 text-red-600" />
                          ) : (
                            <Target className="h-3 w-3 text-yellow-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Optimal Posting Times</h4>
                  <div className="space-y-3">
                    {[
                      { platform: 'Twitter', time: '9:00 AM - 10:00 AM', engagement: '8.5%' },
                      { platform: 'LinkedIn', time: '8:00 AM - 9:00 AM', engagement: '9.2%' },
                      { platform: 'Facebook', time: '1:00 PM - 3:00 PM', engagement: '6.8%' },
                      { platform: 'Instagram', time: '6:00 PM - 8:00 PM', engagement: '10.1%' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                        <div>
                          <div className="font-medium text-sm">{item.platform}</div>
                          <div className="text-xs text-muted-foreground">{item.time}</div>
                        </div>
                        <Badge variant="secondary">{item.engagement}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gaps" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Opportunity Gap Analysis
              </CardTitle>
              <CardDescription>Identify areas where you can outperform competitors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  {
                    opportunity: 'Video Content Creation',
                    impact: 'High',
                    effort: 'Medium',
                    description: 'Competitors are getting 3x more engagement on video content',
                    recommendation: 'Increase video content production by 40%'
                  },
                  {
                    opportunity: 'Community Engagement',
                    impact: 'High',
                    effort: 'Low',
                    description: 'Your response time is faster but engagement frequency is lower',
                    recommendation: 'Implement proactive community engagement strategy'
                  },
                  {
                    opportunity: 'Hashtag Optimization',
                    impact: 'Medium',
                    effort: 'Low',
                    description: 'Competitors use 2x more trending hashtags',
                    recommendation: 'Research and use trending industry hashtags'
                  },
                  {
                    opportunity: 'Influencer Partnerships',
                    impact: 'High',
                    effort: 'High',
                    description: 'Competitors have 5x more influencer collaborations',
                    recommendation: 'Develop micro-influencer partnership program'
                  }
                ].map((gap, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{gap.opportunity}</h4>
                      <div className="flex gap-2">
                        <Badge variant={gap.impact === 'High' ? 'default' : 'secondary'}>
                          {gap.impact} Impact
                        </Badge>
                        <Badge variant={gap.effort === 'Low' ? 'default' : 'outline'}>
                          {gap.effort} Effort
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{gap.description}</p>
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <div className="text-sm font-medium text-primary">Recommendation</div>
                      <div className="text-sm">{gap.recommendation}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompetitorAnalysis;