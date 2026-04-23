import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Globe, 
  Database, 
  AlertCircle, 
  Clock,
  TrendingUp,
  Activity
} from 'lucide-react';

interface ApiPerformanceProps {
  data: {
    endpointMetrics: Array<{
      endpoint: string;
      avgResponseTime: number;
      requestCount: number;
      errorRate: number;
      p95ResponseTime: number;
      throughput: number;
    }>;
    statusCodes: Array<{ code: number; count: number; percentage: number }>;
    slowestQueries: Array<{
      query: string;
      avgTime: number;
      executions: number;
      table: string;
    }>;
  };
}

const STATUS_COLORS = {
  200: '#10b981', // green
  201: '#06b6d4', // cyan
  400: '#f59e0b', // yellow
  404: '#f97316', // orange
  500: '#ef4444', // red
};

export const ApiPerformanceCharts: React.FC<ApiPerformanceProps> = ({ data }) => {
  const [selectedMetric, setSelectedMetric] = useState('responseTime');

  const getStatusColor = (code: number) => {
    if (code >= 200 && code < 300) return 'text-green-600 bg-green-50';
    if (code >= 300 && code < 400) return 'text-blue-600 bg-blue-50';
    if (code >= 400 && code < 500) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const formatQuery = (query: string) => {
    if (query.length > 80) {
      return query.substring(0, 80) + '...';
    }
    return query;
  };

  return (
    <div className="space-y-6">
      {/* API Endpoint Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-600" />
            API Endpoint Performance
          </CardTitle>
          <CardDescription>
            Response times and throughput for key API endpoints
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="responseTime">Response Time</TabsTrigger>
              <TabsTrigger value="throughput">Throughput</TabsTrigger>
              <TabsTrigger value="errorRate">Error Rate</TabsTrigger>
            </TabsList>

            <TabsContent value="responseTime" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.endpointMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="endpoint" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tickFormatter={(value) => value.split('/').pop() || value}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip 
                    formatter={(value, name) => [
                      `${value}ms`, 
                      name === 'avgResponseTime' ? 'Avg Response' : 'P95 Response'
                    ]}
                    labelFormatter={(label) => `Endpoint: ${label}`}
                  />
                  <Bar dataKey="avgResponseTime" fill="#3b82f6" name="avgResponseTime" />
                  <Bar dataKey="p95ResponseTime" fill="#06b6d4" name="p95ResponseTime" />
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>

            <TabsContent value="throughput" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.endpointMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="endpoint" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tickFormatter={(value) => value.split('/').pop() || value}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip 
                    formatter={(value) => [`${value} req/hr`, 'Throughput']}
                    labelFormatter={(label) => `Endpoint: ${label}`}
                  />
                  <Bar dataKey="throughput" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>

            <TabsContent value="errorRate" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.endpointMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="endpoint" 
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tickFormatter={(value) => value.split('/').pop() || value}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip 
                    formatter={(value) => [`${value}%`, 'Error Rate']}
                    labelFormatter={(label) => `Endpoint: ${label}`}
                  />
                  <Bar 
                    dataKey="errorRate" 
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </TabsContent>
          </Tabs>

          {/* Endpoint Details Table */}
          <div className="mt-6 space-y-3">
            <h4 className="text-sm font-medium">Endpoint Details</h4>
            <div className="space-y-2">
              {data.endpointMetrics.map((endpoint, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-sm">{endpoint.endpoint}</div>
                    <div className="text-xs text-muted-foreground">
                      {endpoint.requestCount.toLocaleString()} requests
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-medium">{endpoint.avgResponseTime}ms</div>
                      <div className="text-xs text-muted-foreground">Avg</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{endpoint.p95ResponseTime}ms</div>
                      <div className="text-xs text-muted-foreground">P95</div>
                    </div>
                    <div className="text-center">
                      <Badge 
                        variant={endpoint.errorRate < 1 ? "default" : endpoint.errorRate < 3 ? "secondary" : "destructive"}
                        className="text-xs"
                      >
                        {endpoint.errorRate.toFixed(1)}% errors
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Codes & Query Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* HTTP Status Codes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              HTTP Status Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of response status codes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={data.statusCodes}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    label={({ code, percentage }) => `${code}: ${percentage}%`}
                  >
                    {data.statusCodes.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={STATUS_COLORS[entry.code as keyof typeof STATUS_COLORS] || '#6b7280'} 
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} requests`, 'Count']} />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-2">
                {data.statusCodes.map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ 
                          backgroundColor: STATUS_COLORS[status.code as keyof typeof STATUS_COLORS] || '#6b7280' 
                        }}
                      />
                      <span className={`text-sm font-medium px-2 py-1 rounded ${getStatusColor(status.code)}`}>
                        {status.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{status.count.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground">({status.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Slowest Database Queries */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-600" />
              Slowest Database Queries
            </CardTitle>
            <CardDescription>
              Queries that need optimization attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.slowestQueries.map((query, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-1">
                      <div className="font-mono text-xs bg-muted/50 p-2 rounded">
                        {formatQuery(query.query)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Table: {query.table}
                      </div>
                    </div>
                    <Badge 
                      variant={query.avgTime < 500 ? "secondary" : query.avgTime < 1000 ? "destructive" : "destructive"}
                      className="ml-2"
                    >
                      {query.avgTime < 500 ? 'Normal' : query.avgTime < 1000 ? 'Slow' : 'Critical'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>Avg: {query.avgTime}ms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <span>{query.executions.toLocaleString()} executions</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};