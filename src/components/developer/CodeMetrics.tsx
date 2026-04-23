
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, Code, GitBranch, Users, TrendingUp } from 'lucide-react';

export const CodeMetrics: React.FC = () => {
  const metrics = {
    totalFiles: 247,
    totalLines: 15420,
    components: 89,
    hooks: 23,
    services: 15,
    utilities: 31,
    testCoverage: 78,
    codeQuality: 85,
    performance: 92
  };

  const fileTypeData = [
    { type: 'Components', count: 89, color: '#8884d8' },
    { type: 'Hooks', count: 23, color: '#82ca9d' },
    { type: 'Services', count: 15, color: '#ffc658' },
    { type: 'Utils', count: 31, color: '#ff7c7c' },
    { type: 'Types', count: 12, color: '#8dd1e1' }
  ];

  const complexityData = [
    { name: 'Low', count: 156, percentage: 65 },
    { name: 'Medium', count: 67, percentage: 28 },
    { name: 'High', count: 17, percentage: 7 }
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Code Metrics</h1>
        <p className="text-muted-foreground">Analyze codebase structure, quality, and complexity</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.totalFiles}</p>
                <p className="text-sm text-muted-foreground">Total Files</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Code className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.totalLines.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Lines of Code</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <GitBranch className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.components}</p>
                <p className="text-sm text-muted-foreground">Components</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{metrics.testCoverage}%</p>
                <p className="text-sm text-muted-foreground">Test Coverage</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* File Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>File Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fileTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quality Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Quality Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span>Test Coverage</span>
                <span>{metrics.testCoverage}%</span>
              </div>
              <Progress value={metrics.testCoverage} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between mb-2">
                <span>Code Quality</span>
                <span>{metrics.codeQuality}%</span>
              </div>
              <Progress value={metrics.codeQuality} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between mb-2">
                <span>Performance Score</span>
                <span>{metrics.performance}%</span>
              </div>
              <Progress value={metrics.performance} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Complexity Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Code Complexity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {complexityData.map((item) => (
              <div key={item.name} className="text-center">
                <div className="text-2xl font-bold mb-2">{item.count}</div>
                <div className="text-sm text-muted-foreground mb-2">{item.name} Complexity</div>
                <Badge 
                  variant={item.name === 'Low' ? 'default' : item.name === 'Medium' ? 'secondary' : 'destructive'}
                >
                  {item.percentage}%
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
