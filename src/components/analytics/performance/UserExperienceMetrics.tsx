import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  Monitor, 
  Smartphone, 
  Gauge, 
  Eye,
  Clock,
  TrendingDown
} from 'lucide-react';

interface UserExperienceProps {
  data: {
    pageLoadTimes: Array<{ page: string; avgLoadTime: number; p95LoadTime: number }>;
    coreWebVitals: {
      lcp: number; // Largest Contentful Paint
      fid: number; // First Input Delay
      cls: number; // Cumulative Layout Shift
      fcp: number; // First Contentful Paint
      ttfb: number; // Time to First Byte
    };
    bounceRateBySpeed: Array<{ loadTimeRange: string; bounceRate: number }>;
  };
}

export const UserExperienceMetrics: React.FC<UserExperienceProps> = ({ data }) => {
  const getVitalStatus = (vital: string, value: number) => {
    const thresholds = {
      lcp: { good: 2.5, poor: 4.0 },
      fid: { good: 100, poor: 300 },
      cls: { good: 0.1, poor: 0.25 },
      fcp: { good: 1.8, poor: 3.0 },
      ttfb: { good: 600, poor: 1500 },
    };

    const threshold = thresholds[vital as keyof typeof thresholds];
    if (!threshold) return 'unknown';

    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'needs-improvement': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'poor': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const coreWebVitalsData = [
    {
      name: 'Largest Contentful Paint (LCP)',
      value: data.coreWebVitals.lcp,
      unit: 's',
      status: getVitalStatus('lcp', data.coreWebVitals.lcp),
      description: 'Time to render the largest content element',
      icon: Eye,
      threshold: '< 2.5s'
    },
    {
      name: 'First Input Delay (FID)',
      value: data.coreWebVitals.fid,
      unit: 'ms',
      status: getVitalStatus('fid', data.coreWebVitals.fid),
      description: 'Time from first interaction to browser response',
      icon: Clock,
      threshold: '< 100ms'
    },
    {
      name: 'Cumulative Layout Shift (CLS)',
      value: data.coreWebVitals.cls,
      unit: '',
      status: getVitalStatus('cls', data.coreWebVitals.cls),
      description: 'Visual stability of page layout',
      icon: Monitor,
      threshold: '< 0.1'
    },
    {
      name: 'First Contentful Paint (FCP)',
      value: data.coreWebVitals.fcp,
      unit: 's',
      status: getVitalStatus('fcp', data.coreWebVitals.fcp),
      description: 'Time to first text or image render',
      icon: Gauge,
      threshold: '< 1.8s'
    },
    {
      name: 'Time to First Byte (TTFB)',
      value: data.coreWebVitals.ttfb,
      unit: 'ms',
      status: getVitalStatus('ttfb', data.coreWebVitals.ttfb),
      description: 'Server response time',
      icon: TrendingDown,
      threshold: '< 600ms'
    },
  ];

  const overallScore = Math.round(
    coreWebVitalsData.reduce((score, vital) => {
      switch (vital.status) {
        case 'good': return score + 20;
        case 'needs-improvement': return score + 10;
        case 'poor': return score + 0;
        default: return score;
      }
    }, 0)
  );

  return (
    <div className="space-y-6">
      {/* Overall UX Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-blue-600" />
            User Experience Score
          </CardTitle>
          <CardDescription>
            Overall user experience based on Core Web Vitals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-blue-600">
                {overallScore}
              </div>
              <div className="space-y-1">
                <Badge 
                  variant={overallScore >= 80 ? "default" : overallScore >= 60 ? "secondary" : "destructive"}
                  className="text-sm"
                >
                  {overallScore >= 80 ? 'Excellent' : overallScore >= 60 ? 'Good' : 'Needs Work'}
                </Badge>
                <div className="text-xs text-muted-foreground">out of 100</div>
              </div>
            </div>
            <div className="flex-1">
              <Progress value={overallScore} className="h-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Web Vitals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-green-600" />
            Core Web Vitals
          </CardTitle>
          <CardDescription>
            Google's Core Web Vitals metrics for user experience
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coreWebVitalsData.map((vital, index) => {
              const Icon = vital.icon;
              return (
                <div key={index} className={`p-4 rounded-lg border ${getStatusColor(vital.status)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{vital.name}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold">
                        {vital.value.toFixed(vital.unit === 'ms' ? 0 : vital.unit === 's' ? 1 : 3)}
                      </span>
                      <span className="text-sm text-muted-foreground">{vital.unit}</span>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      Target: {vital.threshold}
                    </div>
                    
                    <div className="text-xs">
                      {vital.description}
                    </div>
                    
                    <Badge 
                      variant={vital.status === 'good' ? "default" : vital.status === 'needs-improvement' ? "secondary" : "destructive"}
                      className="text-xs"
                    >
                      {vital.status === 'good' ? 'Good' : vital.status === 'needs-improvement' ? 'Needs Improvement' : 'Poor'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Page Load Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Page Load Times
            </CardTitle>
            <CardDescription>
              Average and 95th percentile load times by page
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.pageLoadTimes} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" fontSize={12} />
                <YAxis 
                  type="category" 
                  dataKey="page" 
                  fontSize={10}
                  width={80}
                  tickFormatter={(value) => value.replace('/', '')}
                />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value}ms`, 
                    name === 'avgLoadTime' ? 'Average' : 'P95'
                  ]}
                />
                <Bar dataKey="avgLoadTime" fill="#8b5cf6" name="avgLoadTime" />
                <Bar dataKey="p95LoadTime" fill="#06b6d4" name="p95LoadTime" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-orange-600" />
              Bounce Rate by Speed
            </CardTitle>
            <CardDescription>
              How page load speed affects user retention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data.bounceRateBySpeed}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="loadTimeRange" 
                    fontSize={12}
                  />
                  <YAxis 
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip 
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Bounce Rate']}
                    labelFormatter={(label) => `Load Time: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bounceRate" 
                    stroke="#f97316" 
                    strokeWidth={3}
                    dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>

              <div className="space-y-2">
                {data.bounceRateBySpeed.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                    <span className="text-sm font-medium">{item.loadTimeRange}</span>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={item.bounceRate} 
                        className="w-16 h-2"
                      />
                      <span className="text-sm font-bold text-orange-600">
                        {item.bounceRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="text-sm text-orange-800">
                  <strong>Impact:</strong> Users are {Math.round(data.bounceRateBySpeed[4].bounceRate / data.bounceRateBySpeed[0].bounceRate)}x more likely to bounce 
                  when pages load slowly (&gt;5s vs &lt;1s).
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};