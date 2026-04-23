import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  DollarSign, 
  TrendingUp, 
  Target, 
  Users, 
  ShoppingCart, 
  MousePointer, 
  Eye,
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  platform: string;
  spend: number;
  revenue: number;
  roi: number;
  conversions: number;
  clicks: number;
  impressions: number;
  ctr: number;
  cpa: number;
  roas: number;
  period: string;
}

interface ConversionPath {
  touchpoint: string;
  platform: string;
  attribution: number;
  conversions: number;
  value: number;
}

const ROITracking: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  
  const [campaigns] = useState<Campaign[]>([
    {
      id: '1',
      name: 'Product Launch Campaign',
      platform: 'facebook',
      spend: 5000,
      revenue: 18500,
      roi: 270,
      conversions: 45,
      clicks: 1250,
      impressions: 125000,
      ctr: 1.0,
      cpa: 111.11,
      roas: 3.7,
      period: 'Last 30 days'
    },
    {
      id: '2',
      name: 'Brand Awareness Drive',
      platform: 'instagram',
      spend: 3200,
      revenue: 8900,
      roi: 178,
      conversions: 28,
      clicks: 980,
      impressions: 89000,
      ctr: 1.1,
      cpa: 114.29,
      roas: 2.8,
      period: 'Last 30 days'
    },
    {
      id: '3',
      name: 'B2B Lead Generation',
      platform: 'linkedin',
      spend: 4500,
      revenue: 24000,
      roi: 433,
      conversions: 12,
      clicks: 450,
      impressions: 32000,
      ctr: 1.4,
      cpa: 375,
      roas: 5.3,
      period: 'Last 30 days'
    }
  ]);

  const [conversionPaths] = useState<ConversionPath[]>([
    { touchpoint: 'Social Media Ad', platform: 'facebook', attribution: 40, conversions: 34, value: 12500 },
    { touchpoint: 'Organic Social', platform: 'instagram', attribution: 25, conversions: 21, value: 7800 },
    { touchpoint: 'Email (Social CTA)', platform: 'all', attribution: 15, conversions: 13, value: 4200 },
    { touchpoint: 'Direct (Social Influenced)', platform: 'all', attribution: 12, conversions: 10, value: 3800 },
    { touchpoint: 'Referral from Social', platform: 'twitter', attribution: 8, conversions: 7, value: 2100 }
  ]);

  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalRevenue = campaigns.reduce((sum, c) => sum + c.revenue, 0);
  const totalROI = ((totalRevenue - totalSpend) / totalSpend) * 100;
  const totalConversions = campaigns.reduce((sum, c) => sum + c.conversions, 0);
  const avgCPA = totalSpend / totalConversions;
  const avgROAS = totalRevenue / totalSpend;

  const roiTrendData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'ROI %',
        data: [180, 220, 245, Math.round(totalROI)],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'ROAS',
        data: [2.1, 2.8, 3.2, avgROAS],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const platformROIData = {
    labels: campaigns.map(c => c.platform.charAt(0).toUpperCase() + c.platform.slice(1)),
    datasets: [
      {
        label: 'ROI %',
        data: campaigns.map(c => c.roi),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ]
      }
    ]
  };

  const conversionAttributionData = {
    labels: conversionPaths.map(cp => cp.touchpoint),
    datasets: [
      {
        data: conversionPaths.map(cp => cp.attribution),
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

  const getROIColor = (roi: number) => {
    if (roi >= 300) return 'text-green-600';
    if (roi >= 200) return 'text-blue-600';
    if (roi >= 100) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getROIBadge = (roi: number) => {
    if (roi >= 300) return 'Excellent';
    if (roi >= 200) return 'Good';
    if (roi >= 100) return 'Average';
    return 'Poor';
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">ROI & Conversion Tracking</h2>
          <p className="text-muted-foreground">Track return on investment and attribution across all campaigns</p>
        </div>
        <div className="flex items-center gap-2">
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
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
              <SelectItem value="twitter">Twitter</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total ROI</p>
                <p className={`text-2xl font-bold ${getROIColor(totalROI)}`}>
                  {totalROI.toFixed(0)}%
                </p>
                <Badge variant="secondary" className="mt-1">
                  {getROIBadge(totalROI)}
                </Badge>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  ${totalRevenue.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Spend: ${totalSpend.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg CPA</p>
                <p className="text-2xl font-bold text-blue-600">
                  ${avgCPA.toFixed(0)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {totalConversions} conversions
                </p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg ROAS</p>
                <p className="text-2xl font-bold text-purple-600">
                  {avgROAS.toFixed(1)}x
                </p>
                <p className="text-xs text-muted-foreground">
                  Return on Ad Spend
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="attribution">Attribution</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ROI & ROAS Trends</CardTitle>
                <CardDescription>Performance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Line data={roiTrendData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform ROI Comparison</CardTitle>
                <CardDescription>ROI performance by platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Bar data={platformROIData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue Funnel</CardTitle>
              <CardDescription>Social media impact on revenue generation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                  { stage: 'Impressions', value: '246K', color: 'bg-blue-500' },
                  { stage: 'Clicks', value: '2.7K', color: 'bg-green-500' },
                  { stage: 'Visits', value: '2.1K', color: 'bg-yellow-500' },
                  { stage: 'Conversions', value: '85', color: 'bg-purple-500' },
                  { stage: 'Revenue', value: '$51.4K', color: 'bg-red-500' }
                ].map((item, index) => (
                  <div key={index} className="text-center">
                    <div className={`${item.color} text-white rounded-lg p-4 mb-2`}>
                      <div className="text-2xl font-bold">{item.value}</div>
                      <div className="text-sm opacity-90">{item.stage}</div>
                    </div>
                    {index < 4 && (
                      <div className="flex justify-center">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-400"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{campaign.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="capitalize">
                          {campaign.platform}
                        </Badge>
                        <span className="text-sm text-muted-foreground">{campaign.period}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getROIColor(campaign.roi)}`}>
                        {campaign.roi}% ROI
                      </div>
                      <div className="text-sm text-muted-foreground">
                        ${campaign.revenue.toLocaleString()} revenue
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold">${campaign.spend.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Spend</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">{campaign.conversions}</div>
                      <div className="text-xs text-muted-foreground">Conversions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">{campaign.clicks.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Clicks</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">{campaign.ctr.toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground">CTR</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">${campaign.cpa.toFixed(0)}</div>
                      <div className="text-xs text-muted-foreground">CPA</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">{campaign.roas.toFixed(1)}x</div>
                      <div className="text-xs text-muted-foreground">ROAS</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Conversion Attribution</CardTitle>
                <CardDescription>How customers find and convert</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Doughnut data={conversionAttributionData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attribution Breakdown</CardTitle>
                <CardDescription>Detailed touchpoint analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {conversionPaths.map((path, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <div className="font-medium">{path.touchpoint}</div>
                        <div className="text-sm text-muted-foreground capitalize">
                          {path.platform} • {path.conversions} conversions
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{path.attribution}%</div>
                        <div className="text-sm text-muted-foreground">
                          ${path.value.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ROI Forecasting</CardTitle>
              <CardDescription>Predicted performance based on current trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-blue-600">285%</div>
                  <div className="text-sm text-muted-foreground">Projected ROI (Next 30 days)</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-2xl font-bold text-green-600">$68.5K</div>
                  <div className="text-sm text-muted-foreground">Projected Revenue</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Target className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-2xl font-bold text-purple-600">112</div>
                  <div className="text-sm text-muted-foreground">Projected Conversions</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-primary/10 rounded-lg">
                <h4 className="font-semibold text-primary mb-2">Optimization Recommendations</h4>
                <ul className="space-y-2 text-sm">
                  <li>• Increase budget allocation to LinkedIn campaigns (+43% ROI potential)</li>
                  <li>• Reduce Facebook ad spend during low-performance hours (-15% waste)</li>
                  <li>• Test video content format on Instagram (+28% engagement predicted)</li>
                  <li>• Implement retargeting campaigns for abandoned social clicks (+35% conversion lift)</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ROITracking;