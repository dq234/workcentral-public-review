import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Smartphone,
  Tablet,
  Monitor,
  Globe,
  Users,
  Clock,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  MapPin,
  Wifi,
  Battery,
  Signal,
  Download,
  Share2
} from 'lucide-react';

interface MobileAnalyticsData {
  deviceMetrics: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  mobilePerformance: {
    averageLoadTime: number;
    bounceRate: number;
    sessionDuration: number;
    pagesPerSession: number;
  };
  networkData: {
    wifi: number;
    cellular: number;
    offline: number;
  };
  touchInteractions: {
    taps: number;
    swipes: number;
    pinches: number;
    scrolls: number;
  };
  geolocation: Array<{
    country: string;
    users: number;
    percentage: number;
  }>;
  appMetrics: {
    installations: number;
    uninstalls: number;
    activeUsers: number;
    retentionRate: number;
  };
  realTimeUsers: Array<{
    timestamp: string;
    mobile: number;
    tablet: number;
    desktop: number;
  }>;
}

interface MobileAnalyticsProps {
  workspaceId?: string;
}

export const MobileAnalytics: React.FC<MobileAnalyticsProps> = ({ workspaceId }) => {
  const [analytics, setAnalytics] = useState<MobileAnalyticsData>({
    deviceMetrics: {
      mobile: 65,
      tablet: 20,
      desktop: 15
    },
    mobilePerformance: {
      averageLoadTime: 2.3,
      bounceRate: 35,
      sessionDuration: 245,
      pagesPerSession: 3.2
    },
    networkData: {
      wifi: 75,
      cellular: 23,
      offline: 2
    },
    touchInteractions: {
      taps: 15420,
      swipes: 8930,
      pinches: 2340,
      scrolls: 23450
    },
    geolocation: [
      { country: 'United States', users: 2340, percentage: 35 },
      { country: 'United Kingdom', users: 1230, percentage: 18 },
      { country: 'Canada', users: 890, percentage: 13 },
      { country: 'Australia', users: 670, percentage: 10 },
      { country: 'Germany', users: 560, percentage: 8 },
      { country: 'Others', users: 1070, percentage: 16 }
    ],
    appMetrics: {
      installations: 1250,
      uninstalls: 89,
      activeUsers: 3420,
      retentionRate: 68
    },
    realTimeUsers: []
  });

  const [isLiveMode, setIsLiveMode] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  
  const { toast } = useToast();

  // Generate real-time data
  useEffect(() => {
    const generateRealTimeData = () => {
      const now = new Date();
      const data = [];
      
      for (let i = 23; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
        data.push({
          timestamp: timestamp.toISOString(),
          mobile: Math.floor(Math.random() * 50) + 20,
          tablet: Math.floor(Math.random() * 20) + 5,
          desktop: Math.floor(Math.random() * 30) + 10
        });
      }
      
      setAnalytics(prev => ({ ...prev, realTimeUsers: data }));
    };

    generateRealTimeData();
    
    if (isLiveMode) {
      const interval = setInterval(() => {
        setAnalytics(prev => {
          const newData = [...prev.realTimeUsers];
          newData.shift(); // Remove oldest
          newData.push({
            timestamp: new Date().toISOString(),
            mobile: Math.floor(Math.random() * 50) + 20,
            tablet: Math.floor(Math.random() * 20) + 5,
            desktop: Math.floor(Math.random() * 30) + 10
          });
          return { ...prev, realTimeUsers: newData };
        });
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [isLiveMode]);

  const deviceData = [
    { name: 'Mobile', value: analytics.deviceMetrics.mobile, color: '#3b82f6' },
    { name: 'Tablet', value: analytics.deviceMetrics.tablet, color: '#10b981' },
    { name: 'Desktop', value: analytics.deviceMetrics.desktop, color: '#f59e0b' }
  ];

  const networkData = [
    { name: 'WiFi', value: analytics.networkData.wifi, color: '#8b5cf6' },
    { name: 'Cellular', value: analytics.networkData.cellular, color: '#ef4444' },
    { name: 'Offline', value: analytics.networkData.offline, color: '#6b7280' }
  ];

  const touchInteractionData = [
    { name: 'Taps', value: analytics.touchInteractions.taps },
    { name: 'Swipes', value: analytics.touchInteractions.swipes },
    { name: 'Pinches', value: analytics.touchInteractions.pinches },
    { name: 'Scrolls', value: analytics.touchInteractions.scrolls }
  ];

  const handleExportData = () => {
    const exportData = {
      ...analytics,
      exportedAt: new Date().toISOString(),
      timeRange: selectedTimeRange
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mobile-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Data Exported",
      description: "Mobile analytics data has been exported successfully.",
    });
  };

  const handleShareInsights = () => {
    const insights = [
      `Mobile traffic represents ${analytics.deviceMetrics.mobile}% of total users`,
      `Average mobile load time: ${analytics.mobilePerformance.averageLoadTime}s`,
      `Mobile bounce rate: ${analytics.mobilePerformance.bounceRate}%`,
      `App retention rate: ${analytics.appMetrics.retentionRate}%`
    ].join('\n');
    
    if (navigator.share) {
      navigator.share({
        title: 'Mobile Analytics Insights',
        text: insights
      });
    } else {
      navigator.clipboard.writeText(insights);
      toast({
        title: "Insights Copied",
        description: "Mobile analytics insights have been copied to clipboard.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Smartphone className="h-6 w-6" />
            Mobile Analytics
          </h2>
          <p className="text-muted-foreground">Track mobile user behavior and app performance</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={isLiveMode ? "default" : "outline"}
            onClick={() => setIsLiveMode(!isLiveMode)}
          >
            {isLiveMode ? <Zap className="h-4 w-4 mr-2" /> : <Activity className="h-4 w-4 mr-2" />}
            {isLiveMode ? 'Live Mode' : 'Enable Live'}
          </Button>
          <Button variant="outline" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={handleShareInsights}>
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Mobile Users</p>
                <p className="text-2xl font-bold">{analytics.deviceMetrics.mobile}%</p>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +5.2%
                </p>
              </div>
              <Smartphone className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Load Time</p>
                <p className="text-2xl font-bold">{analytics.mobilePerformance.averageLoadTime}s</p>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" />
                  -0.3s
                </p>
              </div>
              <Clock className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">App Installs</p>
                <p className="text-2xl font-bold">{analytics.appMetrics.installations.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +12.8%
                </p>
              </div>
              <Download className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Retention Rate</p>
                <p className="text-2xl font-bold">{analytics.appMetrics.retentionRate}%</p>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +3.1%
                </p>
              </div>
              <Users className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Device Distribution
            </CardTitle>
            <CardDescription>User distribution across device types</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={deviceData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Network Types */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              Network Connection Types
            </CardTitle>
            <CardDescription>How users connect to your app</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={networkData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {networkData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isLiveMode && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
            <Activity className="h-5 w-5" />
            Real-time Users by Device
          </CardTitle>
          <CardDescription>
            Live user activity across different device types
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analytics.realTimeUsers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleString()}
              />
              <Area type="monotone" dataKey="mobile" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="tablet" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
              <Area type="monotone" dataKey="desktop" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Touch Interactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Touch Interactions
            </CardTitle>
            <CardDescription>User touch gesture patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {touchInteractionData.map((interaction, index) => (
                <div key={interaction.name} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">{interaction.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {interaction.value.toLocaleString()}
                    </span>
                  </div>
                  <Progress 
                    value={(interaction.value / Math.max(...touchInteractionData.map(i => i.value))) * 100} 
                    className="h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Geographic Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Geographic Distribution
            </CardTitle>
            <CardDescription>Mobile users by location</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.geolocation.map((location, index) => (
                <div key={location.country} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{location.country}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {location.users.toLocaleString()}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {location.percentage}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Signal className="h-5 w-5" />
            Mobile Performance Metrics
          </CardTitle>
          <CardDescription>
            Key performance indicators for mobile user experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Load Time</span>
              </div>
              <p className="text-2xl font-bold">{analytics.mobilePerformance.averageLoadTime}s</p>
              <Progress value={75} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Bounce Rate</span>
              </div>
              <p className="text-2xl font-bold">{analytics.mobilePerformance.bounceRate}%</p>
              <Progress value={analytics.mobilePerformance.bounceRate} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Session Duration</span>
              </div>
              <p className="text-2xl font-bold">{Math.floor(analytics.mobilePerformance.sessionDuration / 60)}m</p>
              <Progress value={65} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Pages/Session</span>
              </div>
              <p className="text-2xl font-bold">{analytics.mobilePerformance.pagesPerSession}</p>
              <Progress value={80} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};