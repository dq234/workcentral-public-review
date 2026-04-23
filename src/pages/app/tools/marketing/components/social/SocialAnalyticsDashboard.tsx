import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  Users, 
  MessageSquare, 
  Share2, 
  Heart,
  Eye,
  Calendar,
  Target,
  BarChart3,
  PieChart,
  Download,
  RefreshCw
} from "lucide-react";
import { Line, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface AnalyticsMetrics {
  totalPosts: number;
  totalEngagement: number;
  avgEngagementRate: number;
  topPerformingPlatform: string;
  weeklyGrowth: number;
  platformMetrics: {
    platform: string;
    posts: number;
    engagement: number;
    reach: number;
  }[];
  engagementHistory: {
    date: string;
    likes: number;
    comments: number;
    shares: number;
  }[];
}

const SocialAnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - in real implementation, this would come from API
  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        setMetrics({
          totalPosts: 156,
          totalEngagement: 12500,
          avgEngagementRate: 4.2,
          topPerformingPlatform: 'Instagram',
          weeklyGrowth: 15.3,
          platformMetrics: [
            { platform: 'Instagram', posts: 65, engagement: 5800, reach: 45000 },
            { platform: 'Facebook', posts: 42, engagement: 3200, reach: 28000 },
            { platform: 'Twitter', posts: 35, engagement: 2100, reach: 18000 },
            { platform: 'LinkedIn', posts: 14, engagement: 1400, reach: 12000 }
          ],
          engagementHistory: [
            { date: '2024-01-01', likes: 450, comments: 89, shares: 67 },
            { date: '2024-01-02', likes: 520, comments: 102, shares: 78 },
            { date: '2024-01-03', likes: 480, comments: 95, shares: 71 },
            { date: '2024-01-04', likes: 610, comments: 118, shares: 89 },
            { date: '2024-01-05', likes: 550, comments: 108, shares: 82 },
            { date: '2024-01-06', likes: 590, comments: 115, shares: 86 },
            { date: '2024-01-07', likes: 630, comments: 122, shares: 94 }
          ]
        });
        setIsLoading(false);
      }, 1000);
    };

    fetchAnalytics();
  }, [timeRange, selectedPlatform]);

  const engagementChartData = {
    labels: metrics?.engagementHistory.map(item => 
      new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    ) || [],
    datasets: [
      {
        label: 'Likes',
        data: metrics?.engagementHistory.map(item => item.likes) || [],
        borderColor: 'hsl(var(--primary))',
        backgroundColor: 'hsl(var(--primary) / 0.1)',
        tension: 0.4,
      },
      {
        label: 'Comments',
        data: metrics?.engagementHistory.map(item => item.comments) || [],
        borderColor: 'hsl(var(--secondary))',
        backgroundColor: 'hsl(var(--secondary) / 0.1)',
        tension: 0.4,
      },
      {
        label: 'Shares',
        data: metrics?.engagementHistory.map(item => item.shares) || [],
        borderColor: 'hsl(var(--accent))',
        backgroundColor: 'hsl(var(--accent) / 0.1)',
        tension: 0.4,
      }
    ]
  };

  const platformDistributionData = {
    labels: metrics?.platformMetrics.map(item => item.platform) || [],
    datasets: [{
      data: metrics?.platformMetrics.map(item => item.engagement) || [],
      backgroundColor: [
        'hsl(var(--primary))',
        'hsl(var(--secondary))', 
        'hsl(var(--accent))',
        'hsl(var(--muted))'
      ],
    }]
  };

  const MetricCard = ({ title, value, subtitle, icon: Icon, trend }: any) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-center space-x-2">
              <p className="text-2xl font-bold">{value}</p>
              {trend && (
                <span className={`flex items-center text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <TrendingUp className={`h-4 w-4 mr-1 ${trend < 0 ? 'rotate-180' : ''}`} />
                  {Math.abs(trend)}%
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Social Media Analytics</h2>
          <p className="text-muted-foreground">Comprehensive insights into your social media performance</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="twitter">Twitter</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Posts"
          value={metrics?.totalPosts || 0}
          subtitle="This period"
          icon={BarChart3}
          trend={metrics?.weeklyGrowth}
        />
        <MetricCard
          title="Total Engagement"
          value={metrics?.totalEngagement?.toLocaleString() || '0'}
          subtitle="Likes, comments, shares"
          icon={Heart}
          trend={12.5}
        />
        <MetricCard
          title="Engagement Rate"
          value={`${metrics?.avgEngagementRate || 0}%`}
          subtitle="Average across platforms"
          icon={Target}
          trend={-2.1}
        />
        <MetricCard
          title="Top Platform"
          value={metrics?.topPerformingPlatform || 'N/A'}
          subtitle="Highest engagement"
          icon={TrendingUp}
        />
      </div>

      {/* Charts */}
      <Tabs defaultValue="engagement" className="space-y-6">
        <TabsList>
          <TabsTrigger value="engagement">Engagement Trends</TabsTrigger>
          <TabsTrigger value="platforms">Platform Performance</TabsTrigger>
          <TabsTrigger value="content">Content Analysis</TabsTrigger>
          <TabsTrigger value="audience">Audience Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="engagement" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Engagement Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {metrics && (
                  <Line 
                    data={engagementChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true
                        }
                      }
                    }}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platforms" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {metrics && (
                    <Pie 
                      data={platformDistributionData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'bottom' as const,
                          },
                        },
                      }}
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics?.platformMetrics.map((platform, index) => (
                    <div key={platform.platform} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full" style={{
                          backgroundColor: ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'][index]
                        }}></div>
                        <span className="font-medium">{platform.platform}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{platform.engagement.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">{platform.posts} posts</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((item, index) => (
                    <div key={item} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Sample post content #{item}</p>
                        <p className="text-sm text-muted-foreground">1,{200 + index * 100} engagements</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Content Types Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { type: 'Images', engagement: 4200, posts: 85 },
                    { type: 'Videos', engagement: 3800, posts: 42 },
                    { type: 'Carousels', engagement: 2900, posts: 28 },
                    { type: 'Text Only', engagement: 1600, posts: 35 }
                  ].map((content, index) => (
                    <div key={content.type} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="font-medium">{content.type}</span>
                      <div className="text-right">
                        <p className="font-semibold">{content.engagement.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">{content.posts} posts</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audience" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Demographics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>18-24</span>
                    <span className="font-medium">32%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>25-34</span>
                    <span className="font-medium">45%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>35-44</span>
                    <span className="font-medium">18%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>45+</span>
                    <span className="font-medium">5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>United States</span>
                    <span className="font-medium">42%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>United Kingdom</span>
                    <span className="font-medium">18%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Canada</span>
                    <span className="font-medium">12%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Australia</span>
                    <span className="font-medium">8%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Best Posting Times</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>9:00 AM</span>
                    <span className="font-medium">High</span>
                  </div>
                  <div className="flex justify-between">
                    <span>1:00 PM</span>
                    <span className="font-medium">Medium</span>
                  </div>
                  <div className="flex justify-between">
                    <span>6:00 PM</span>
                    <span className="font-medium">High</span>
                  </div>
                  <div className="flex justify-between">
                    <span>8:00 PM</span>
                    <span className="font-medium">Very High</span>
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

export default SocialAnalyticsDashboard;