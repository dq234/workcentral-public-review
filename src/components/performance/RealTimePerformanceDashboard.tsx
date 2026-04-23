
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Zap, Users, Database } from 'lucide-react';

interface PerformanceMetric {
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
}

interface PerformanceData {
  timestamp: string;
  responseTime: number;
  throughput: number;
  errorRate: number;
  cpuUsage: number;
}

export const RealTimePerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchPerformanceData = async () => {
    try {
      // Simulate real-time performance data
      const newMetrics: PerformanceMetric[] = [
        {
          name: 'Response Time',
          value: Math.random() * 300 + 100,
          target: 200,
          unit: 'ms',
          trend: 'stable',
          status: 'good'
        },
        {
          name: 'Throughput',
          value: Math.random() * 1000 + 500,
          target: 800,
          unit: 'req/min',
          trend: 'up',
          status: 'good'
        },
        {
          name: 'Error Rate',
          value: Math.random() * 2,
          target: 1,
          unit: '%',
          trend: 'down',
          status: 'good'
        },
        {
          name: 'CPU Usage',
          value: Math.random() * 80 + 10,
          target: 70,
          unit: '%',
          trend: 'stable',
          status: 'warning'
        }
      ];

      // Update status based on target comparison
      newMetrics.forEach(metric => {
        if (metric.name === 'Error Rate') {
          metric.status = metric.value > metric.target ? 'critical' : 'good';
        } else {
          metric.status = metric.value > metric.target ? 'warning' : 'good';
        }
      });

      setMetrics(newMetrics);

      // Add new data point to performance chart
      const newDataPoint: PerformanceData = {
        timestamp: new Date().toLocaleTimeString(),
        responseTime: newMetrics[0].value,
        throughput: newMetrics[1].value,
        errorRate: newMetrics[2].value,
        cpuUsage: newMetrics[3].value
      };

      setPerformanceData(prev => [...prev.slice(-19), newDataPoint]);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
    }
  };

  useEffect(() => {
    fetchPerformanceData();
    const interval = setInterval(fetchPerformanceData, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getMetricIcon = (name: string) => {
    switch (name) {
      case 'Response Time': return <Zap className="h-4 w-4" />;
      case 'Throughput': return <Activity className="h-4 w-4" />;
      case 'Error Rate': return <Database className="h-4 w-4" />;
      case 'CPU Usage': return <Users className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Real-Time Performance</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Performance Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.name}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getMetricIcon(metric.name)}
                  <span>{metric.name}</span>
                </div>
                <Badge className={`${getStatusColor(metric.status)} text-white`}>
                  {metric.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metric.value.toFixed(1)}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  {metric.unit}
                </span>
              </div>
              <Progress 
                value={(metric.value / metric.target) * 100} 
                className="mt-2"
              />
              <div className="text-xs text-muted-foreground mt-1">
                Target: {metric.target}{metric.unit}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="responseTime" 
                  stroke="#8884d8" 
                  name="Response Time (ms)"
                />
                <Line 
                  type="monotone" 
                  dataKey="throughput" 
                  stroke="#82ca9d" 
                  name="Throughput (req/min)"
                />
                <Line 
                  type="monotone" 
                  dataKey="errorRate" 
                  stroke="#ff7300" 
                  name="Error Rate (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
