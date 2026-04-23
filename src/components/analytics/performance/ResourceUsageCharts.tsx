import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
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
  HardDrive, 
  Wifi, 
  Cloud, 
  Database,
  TrendingUp,
  Download,
  Upload
} from 'lucide-react';

interface ResourceUsageProps {
  data: {
    storageMetrics: {
      totalUsed: number;
      totalAvailable: number;
      usageByType: Array<{ type: string; size: number; percentage: number }>;
      growthTrend: Array<{ date: string; usage: number }>;
    };
    bandwidthUsage: Array<{ date: string; upload: number; download: number }>;
    cdnMetrics: {
      hitRate: number;
      avgResponseTime: number;
      totalRequests: number;
      dataTransferred: number;
    };
  };
}

const STORAGE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export const ResourceUsageCharts: React.FC<ResourceUsageProps> = ({ data }) => {
  const storageUsagePercentage = (data.storageMetrics.totalUsed / data.storageMetrics.totalAvailable) * 100;
  
  const formatFileSize = (sizeInGB: number) => {
    if (sizeInGB < 1) {
      return `${(sizeInGB * 1024).toFixed(0)} MB`;
    }
    return `${sizeInGB.toFixed(1)} GB`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Storage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <HardDrive className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {formatFileSize(data.storageMetrics.totalUsed)}
                </div>
                <div className="text-sm text-muted-foreground">Storage Used</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Cloud className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.cdnMetrics.hitRate.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">CDN Hit Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Wifi className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {formatFileSize(data.cdnMetrics.dataTransferred)}
                </div>
                <div className="text-sm text-muted-foreground">Data Transferred</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Storage Usage Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-blue-600" />
              Storage Usage Breakdown
            </CardTitle>
            <CardDescription>
              Storage consumption by data type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Overall Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Usage</span>
                  <span className="text-sm text-muted-foreground">
                    {formatFileSize(data.storageMetrics.totalUsed)} / {formatFileSize(data.storageMetrics.totalAvailable)}
                  </span>
                </div>
                <Progress value={storageUsagePercentage} className="h-3" />
                <div className="text-xs text-muted-foreground">
                  {storageUsagePercentage.toFixed(1)}% of available storage
                </div>
              </div>

              {/* Usage by Type */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Storage by Type</h4>
                {data.storageMetrics.usageByType.map((item, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: STORAGE_COLORS[index % STORAGE_COLORS.length] }}
                        />
                        <span className="font-medium">{item.type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{formatFileSize(item.size)}</span>
                        <Badge variant="secondary" className="text-xs">
                          {item.percentage}%
                        </Badge>
                      </div>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>

              {/* Storage Alert */}
              {storageUsagePercentage > 80 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-800 text-sm">
                    <HardDrive className="h-4 w-4" />
                    <span className="font-medium">Storage Warning</span>
                  </div>
                  <div className="text-red-700 text-xs mt-1">
                    Storage usage is high. Consider upgrading your plan or cleaning up unused files.
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Storage Growth Trend
            </CardTitle>
            <CardDescription>
              Storage usage over the past 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data.storageMetrics.growthTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  fontSize={12}
                  tickFormatter={formatDate}
                />
                <YAxis 
                  fontSize={12}
                  tickFormatter={(value) => formatFileSize(value)}
                />
                <Tooltip 
                  formatter={(value) => [formatFileSize(Number(value)), 'Storage Used']}
                  labelFormatter={(date) => `Date: ${formatDate(date)}`}
                />
                <Area
                  type="monotone"
                  dataKey="usage"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-800">
                <strong>Growth Rate:</strong> {' '}
                {(() => {
                  const firstUsage = data.storageMetrics.growthTrend[0]?.usage || 0;
                  const lastUsage = data.storageMetrics.growthTrend[data.storageMetrics.growthTrend.length - 1]?.usage || 0;
                  const growthRate = firstUsage > 0 ? ((lastUsage - firstUsage) / firstUsage) * 100 : 0;
                  return `${growthRate > 0 ? '+' : ''}${growthRate.toFixed(1)}% over 30 days`;
                })()}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bandwidth Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wifi className="h-5 w-5 text-purple-600" />
            Bandwidth Usage
          </CardTitle>
          <CardDescription>
            Upload and download bandwidth consumption over the past week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.bandwidthUsage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                fontSize={12}
                tickFormatter={formatDate}
              />
              <YAxis 
                fontSize={12}
                tickFormatter={(value) => `${value} MB`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `${value} MB`, 
                  name === 'download' ? 'Download' : 'Upload'
                ]}
                labelFormatter={(date) => `Date: ${formatDate(date)}`}
              />
              <Line 
                type="monotone" 
                dataKey="download" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                name="download"
              />
              <Line 
                type="monotone" 
                dataKey="upload" 
                stroke="#f59e0b" 
                strokeWidth={2}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                name="upload"
              />
            </LineChart>
          </ResponsiveContainer>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg">
              <Download className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-sm font-medium text-green-800">Total Downloads</div>
                <div className="text-lg font-bold text-green-900">
                  {data.bandwidthUsage.reduce((sum, day) => sum + day.download, 0).toFixed(1)} MB
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 bg-yellow-50 rounded-lg">
              <Upload className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-sm font-medium text-yellow-800">Total Uploads</div>
                <div className="text-lg font-bold text-yellow-900">
                  {data.bandwidthUsage.reduce((sum, day) => sum + day.upload, 0).toFixed(1)} MB
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CDN Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-cyan-600" />
            CDN Performance Metrics
          </CardTitle>
          <CardDescription>
            Content Delivery Network performance and efficiency
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Hit Rate</div>
              <div className="text-2xl font-bold text-cyan-600">
                {data.cdnMetrics.hitRate.toFixed(1)}%
              </div>
              <Progress value={data.cdnMetrics.hitRate} className="h-2" />
              <div className="text-xs text-muted-foreground">
                {data.cdnMetrics.hitRate >= 90 ? 'Excellent' : data.cdnMetrics.hitRate >= 80 ? 'Good' : 'Needs Improvement'}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Avg Response Time</div>
              <div className="text-2xl font-bold text-green-600">
                {data.cdnMetrics.avgResponseTime.toFixed(0)}ms
              </div>
              <Progress 
                value={Math.min((data.cdnMetrics.avgResponseTime / 100) * 100, 100)} 
                className="h-2" 
              />
              <div className="text-xs text-muted-foreground">
                {data.cdnMetrics.avgResponseTime <= 50 ? 'Excellent' : data.cdnMetrics.avgResponseTime <= 100 ? 'Good' : 'Slow'}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Total Requests</div>
              <div className="text-2xl font-bold text-blue-600">
                {data.cdnMetrics.totalRequests.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                Requests served
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Data Transferred</div>
              <div className="text-2xl font-bold text-purple-600">
                {formatFileSize(data.cdnMetrics.dataTransferred)}
              </div>
              <div className="text-xs text-muted-foreground">
                Total bandwidth
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-cyan-50 rounded-lg border border-cyan-200">
            <div className="flex items-center gap-2 mb-2">
              <Cloud className="h-4 w-4 text-cyan-600" />
              <span className="text-sm font-medium text-cyan-800">CDN Insights</span>
            </div>
            <div className="space-y-1 text-xs text-cyan-700">
              <div>• High hit rate ({data.cdnMetrics.hitRate.toFixed(1)}%) indicates effective caching</div>
              <div>• Fast response times ({data.cdnMetrics.avgResponseTime.toFixed(0)}ms) improve user experience</div>
              <div>• {data.cdnMetrics.totalRequests.toLocaleString()} requests served efficiently</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};