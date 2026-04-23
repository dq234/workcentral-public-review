import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Activity, Clock, Zap, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface PerformanceMetric {
  id: string;
  metric_name: string;
  value: number;
  metric_type: string;
  recorded_at: string;
  workspace_id: string;
  metadata: any;
}

export const PerformanceDashboard = () => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');

  const loadMetrics = async () => {
    try {
      const hoursBack = {
        '1h': 1,
        '24h': 24,
        '7d': 168,
        '30d': 720
      }[timeRange];

      const { data, error } = await supabase
        .from('performance_metrics')
        .select('*')
        .gte('created_at', new Date(Date.now() - hoursBack * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMetrics(data || []);
    } catch (error) {
      console.error('Failed to load performance metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, [timeRange]);

  const getAverageMetric = (metricName: string) => {
    const metricValues = metrics
      .filter(m => m.metric_name === metricName)
      .map(m => m.value);
    
    if (metricValues.length === 0) return 0;
    return metricValues.reduce((a, b) => a + b, 0) / metricValues.length;
  };

  const getChartData = (metricName: string) => {
    return metrics
      .filter(m => m.metric_name === metricName)
      .reverse()
      .slice(-20)
      .map(m => ({
        time: new Date(m.recorded_at).toLocaleTimeString(),
        value: m.value
      }));
  };

  const getMetricStatus = (value: number, metricName: string) => {
    const thresholds = {
      'page_load_time': { good: 1000, poor: 3000 },
      'lcp': { good: 2500, poor: 4000 },
      'fid': { good: 100, poor: 300 }
    };

    const threshold = thresholds[metricName as keyof typeof thresholds];
    if (!threshold) return 'default';

    if (value <= threshold.good) return 'default';
    if (value <= threshold.poor) return 'secondary';
    return 'destructive';
  };

  const metrics_summary = [
    {
      name: 'Page Load Time',
      key: 'page_load_time',
      value: getAverageMetric('page_load_time'),
      unit: 'ms',
      icon: Clock
    },
    {
      name: 'Largest Contentful Paint',
      key: 'lcp',
      value: getAverageMetric('lcp'),
      unit: 'ms',
      icon: Activity
    },
    {
      name: 'First Input Delay',
      key: 'fid',
      value: getAverageMetric('fid'),
      unit: 'ms',
      icon: Zap
    },
    {
      name: 'User Interactions',
      key: 'user_interaction_click',
      value: metrics.filter(m => m.metric_name.startsWith('user_interaction')).length,
      unit: 'count',
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Performance Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor application performance and user experience metrics
          </p>
        </div>
        <div className="flex gap-2">
          {(['1h', '24h', '7d', '30d'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics_summary.map((metric) => {
          const Icon = metric.icon;
          const status = getMetricStatus(metric.value, metric.key);
          
          return (
            <Card key={metric.key}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <Badge variant={status}>
                    {metric.value.toFixed(0)}{metric.unit}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium text-foreground">{metric.name}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Page Load Times</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getChartData('page_load_time')}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Core Web Vitals</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { name: 'LCP', value: getAverageMetric('lcp') },
                { name: 'FID', value: getAverageMetric('fid') }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : metrics.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No performance metrics available for the selected time range
            </p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {metrics.slice(0, 50).map((metric) => (
                <div key={metric.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium text-sm">
                      {metric.metric_name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                     <p className="text-xs text-muted-foreground">
                       {new Date(metric.recorded_at).toLocaleString()}
                     </p>
                   </div>
                   <Badge variant={getMetricStatus(metric.value, metric.metric_name)}>
                     {metric.value.toFixed(2)} {metric.metric_type}
                   </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};