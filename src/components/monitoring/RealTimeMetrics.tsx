
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Zap, Globe, AlertTriangle } from 'lucide-react';

interface Metric {
  name: string;
  value: number;
  unit: string;
  threshold: number;
  status: 'good' | 'warning' | 'critical';
}

interface RealTimeMetricsProps {
  refreshInterval?: number;
}

export const RealTimeMetrics: React.FC<RealTimeMetricsProps> = ({ 
  refreshInterval = 5000 
}) => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchMetrics = async () => {
    try {
      // Simulate real-time metrics - replace with actual API call
      const newMetrics: Metric[] = [
        {
          name: 'Response Time',
          value: Math.random() * 200 + 50,
          unit: 'ms',
          threshold: 200,
          status: 'good'
        },
        {
          name: 'Error Rate',
          value: Math.random() * 5,
          unit: '%',
          threshold: 5,
          status: 'good'
        },
        {
          name: 'Active Users',
          value: Math.floor(Math.random() * 1000 + 100),
          unit: 'users',
          threshold: 50,
          status: 'good'
        },
        {
          name: 'Server Load',
          value: Math.random() * 100,
          unit: '%',
          threshold: 80,
          status: 'good'
        }
      ];

      // Determine status based on thresholds
      newMetrics.forEach(metric => {
        if (metric.name === 'Error Rate') {
          metric.status = metric.value > metric.threshold ? 'critical' : 
                         metric.value > metric.threshold * 0.7 ? 'warning' : 'good';
        } else {
          metric.status = metric.value > metric.threshold ? 'critical' : 
                         metric.value > metric.threshold * 0.8 ? 'warning' : 'good';
        }
      });

      setMetrics(newMetrics);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (name: string) => {
    switch (name) {
      case 'Response Time': return <Zap className="h-4 w-4" />;
      case 'Error Rate': return <AlertTriangle className="h-4 w-4" />;
      case 'Active Users': return <Globe className="h-4 w-4" />;
      case 'Server Load': return <Activity className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Real-Time Metrics</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.name} className="relative">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(metric.name)}
                  <span>{metric.name}</span>
                </div>
                <Badge className={`${getStatusColor(metric.status)} text-white`}>
                  {metric.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metric.value.toFixed(metric.name === 'Active Users' ? 0 : 1)}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  {metric.unit}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Threshold: {metric.threshold}{metric.unit}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
