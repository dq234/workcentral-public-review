import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  Route, 
  AlertTriangle, 
  Mouse, 
  ArrowRight,
  TrendingDown,
  Clock,
  Target,
  Eye
} from 'lucide-react';

interface UserJourneyProps {
  data: {
    topPaths: Array<{ path: string; users: number; conversionRate: number }>;
    dropOffPoints: Array<{ page: string; dropOffRate: number }>;
    commonActions: Array<{ action: string; frequency: number; avgTime: number }>;
  };
}

export const UserJourneyAnalysis: React.FC<UserJourneyProps> = ({ data }) => {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  const formatPath = (path: string) => {
    return path.split(' → ').map((step, index, array) => (
      <span key={index} className="inline-flex items-center">
        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
          {step.replace(/^\//, '') || 'Home'}
        </span>
        {index < array.length - 1 && (
          <ArrowRight className="h-3 w-3 mx-1 text-muted-foreground" />
        )}
      </span>
    ));
  };

  const avgConversionRate = data.topPaths.reduce((sum, path) => sum + path.conversionRate, 0) / data.topPaths.length;
  const totalPathUsers = data.topPaths.reduce((sum, path) => sum + path.users, 0);

  return (
    <div className="space-y-6">
      {/* Journey Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Route className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.topPaths.length}</div>
                <div className="text-sm text-muted-foreground">Unique Paths</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Target className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{avgConversionRate.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Avg Conversion</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.dropOffPoints.length}</div>
                <div className="text-sm text-muted-foreground">Drop-off Points</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Mouse className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{data.commonActions.length}</div>
                <div className="text-sm text-muted-foreground">Common Actions</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="paths" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="paths" className="flex items-center gap-2">
            <Route className="h-4 w-4" />
            User Paths
          </TabsTrigger>
          <TabsTrigger value="dropoffs" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Drop-offs
          </TabsTrigger>
          <TabsTrigger value="actions" className="flex items-center gap-2">
            <Mouse className="h-4 w-4" />
            Actions
          </TabsTrigger>
        </TabsList>

        {/* Top User Paths */}
        <TabsContent value="paths" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route className="h-5 w-5 text-blue-600" />
                Most Popular User Journeys
              </CardTitle>
              <CardDescription>
                Common paths users take through your application
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.topPaths.map((pathData, index) => {
                  const isSelected = selectedPath === pathData.path;
                  const percentage = totalPathUsers > 0 ? (pathData.users / totalPathUsers) * 100 : 0;
                  
                  return (
                    <div 
                      key={index}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-border hover:border-blue-300'
                      }`}
                      onClick={() => setSelectedPath(isSelected ? null : pathData.path)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              #{index + 1}
                            </Badge>
                            <span className="text-sm font-medium">
                              {pathData.users.toLocaleString()} users
                            </span>
                            <Badge 
                              variant={pathData.conversionRate >= avgConversionRate ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {pathData.conversionRate}% conversion
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {percentage.toFixed(1)}% of journeys
                          </div>
                        </div>

                        <div className="flex items-center gap-1 flex-wrap">
                          {formatPath(pathData.path)}
                        </div>

                        <Progress value={percentage} className="h-2" />

                        {isSelected && (
                          <div className="mt-4 p-3 bg-white rounded border">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Users:</span>
                                <span className="ml-2 font-medium">{pathData.users.toLocaleString()}</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Conversion Rate:</span>
                                <span className="ml-2 font-medium">{pathData.conversionRate}%</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Path Length:</span>
                                <span className="ml-2 font-medium">{pathData.path.split(' → ').length} steps</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Performance:</span>
                                <Badge 
                                  variant={pathData.conversionRate >= avgConversionRate ? "default" : "secondary"}
                                  className="ml-2 text-xs"
                                >
                                  {pathData.conversionRate >= avgConversionRate ? 'Above Average' : 'Below Average'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Drop-off Analysis */}
        <TabsContent value="dropoffs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                User Drop-off Points
              </CardTitle>
              <CardDescription>
                Pages where users commonly exit or abandon their journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.dropOffPoints}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="page" 
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      tickFormatter={(value) => 
                        value.length > 20 ? `${value.substring(0, 20)}...` : value
                      }
                    />
                    <YAxis 
                      fontSize={12}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Drop-off Rate']}
                      labelFormatter={(label) => `Page: ${label}`}
                    />
                    <Bar 
                      dataKey="dropOffRate" 
                      fill="#ef4444"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

                <div className="space-y-3">
                  {data.dropOffPoints.map((dropOff, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span className="font-medium text-red-900">
                          {dropOff.page}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={dropOff.dropOffRate >= 70 ? "destructive" : dropOff.dropOffRate >= 50 ? "secondary" : "outline"}
                          className="text-xs"
                        >
                          {dropOff.dropOffRate >= 70 ? 'Critical' : dropOff.dropOffRate >= 50 ? 'High' : 'Moderate'}
                        </Badge>
                        <span className="font-bold text-red-600">
                          {dropOff.dropOffRate}% drop-off
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Common Actions */}
        <TabsContent value="actions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mouse className="h-5 w-5 text-purple-600" />
                Most Common User Actions
              </CardTitle>
              <CardDescription>
                Frequently performed actions and their average completion times
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={data.commonActions}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="action" 
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      yAxisId="frequency"
                      fontSize={12}
                      orientation="left"
                    />
                    <YAxis 
                      yAxisId="time"
                      fontSize={12}
                      orientation="right"
                    />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'frequency' ? `${value} times` : `${value}ms`,
                        name === 'frequency' ? 'Frequency' : 'Avg Time'
                      ]}
                    />
                    <Area
                      yAxisId="frequency"
                      type="monotone"
                      dataKey="frequency"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.6}
                    />
                    <Area
                      yAxisId="time"
                      type="monotone"
                      dataKey="avgTime"
                      stroke="#06b6d4"
                      fill="#06b6d4"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.commonActions.map((action, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{action.action}</h4>
                        <Badge variant="outline" className="text-xs">
                          #{index + 1}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Frequency:</span>
                          <span className="font-medium">{action.frequency.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Avg Time:</span>
                          <span className="font-medium">{(action.avgTime / 1000).toFixed(1)}s</span>
                        </div>
                        <Progress 
                          value={(action.frequency / Math.max(...data.commonActions.map(a => a.frequency))) * 100} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};