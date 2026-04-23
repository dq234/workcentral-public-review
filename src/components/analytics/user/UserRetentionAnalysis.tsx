import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Calendar, 
  Users, 
  Target,
  AlertCircle,
  Star,
  Download
} from 'lucide-react';

interface UserRetentionProps {
  data: {
    dailyRetention: Array<{ day: number; rate: number }>;
    weeklyRetention: Array<{ week: number; rate: number }>;
    monthlyRetention: Array<{ month: number; rate: number }>;
    cohortData: Array<{ cohort: string; size: number; retention: number[] }>;
  };
}

export const UserRetentionAnalysis: React.FC<UserRetentionProps> = ({ data }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('monthly');
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);

  const retentionData = {
    daily: data.dailyRetention,
    weekly: data.weeklyRetention,
    monthly: data.monthlyRetention,
  }[selectedTimeframe as keyof typeof retentionData] || data.monthlyRetention;

  const currentRetention = retentionData[retentionData.length - 1]?.rate || 0;
  const previousRetention = retentionData[retentionData.length - 2]?.rate || 0;
  const retentionTrend = currentRetention - previousRetention;

  const avgRetention = retentionData.reduce((sum, item) => sum + item.rate, 0) / retentionData.length;
  const bestCohort = data.cohortData.reduce((best, current) => 
    (current.retention[current.retention.length - 1] > best.retention[best.retention.length - 1]) ? current : best
  );

  const getCohortRetentionClass = (rate: number) => {
    if (rate >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (rate >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (rate >= 40) return 'bg-orange-100 text-orange-800 border-orange-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="space-y-6">
      {/* Retention Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{currentRetention.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Current Retention</div>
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
                <div className="text-2xl font-bold">{avgRetention.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Average Retention</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${retentionTrend >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                {retentionTrend >= 0 ? 
                  <TrendingUp className="h-5 w-5 text-green-600" /> :
                  <AlertCircle className="h-5 w-5 text-red-600" />
                }
              </div>
              <div>
                <div className={`text-2xl font-bold ${retentionTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {retentionTrend >= 0 ? '+' : ''}{retentionTrend.toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Trend</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Star className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{bestCohort.size}</div>
                <div className="text-sm text-muted-foreground">Best Cohort Size</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTimeframe} onValueChange={setSelectedTimeframe} className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="daily" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Daily
            </TabsTrigger>
            <TabsTrigger value="weekly" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Weekly
            </TabsTrigger>
            <TabsTrigger value="monthly" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Monthly
            </TabsTrigger>
          </TabsList>

          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Data
          </Button>
        </div>

        {/* Retention Trend Charts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              {selectedTimeframe.charAt(0).toUpperCase() + selectedTimeframe.slice(1)} Retention Trend
            </CardTitle>
            <CardDescription>
              User retention rates over {selectedTimeframe} periods
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={retentionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey={selectedTimeframe === 'daily' ? 'day' : selectedTimeframe === 'weekly' ? 'week' : 'month'}
                  fontSize={12}
                  tickFormatter={(value) => {
                    if (selectedTimeframe === 'daily') return `Day ${value}`;
                    if (selectedTimeframe === 'weekly') return `Week ${value}`;
                    return `Month ${value}`;
                  }}
                />
                <YAxis 
                  fontSize={12}
                  tickFormatter={(value) => `${value}%`}
                  domain={[0, 100]}
                />
                <Tooltip 
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Retention Rate']}
                  labelFormatter={(label) => {
                    if (selectedTimeframe === 'daily') return `Day ${label}`;
                    if (selectedTimeframe === 'weekly') return `Week ${label}`;
                    return `Month ${label}`;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="font-medium text-blue-900">Highest Retention</div>
                <div className="text-blue-700">
                  {Math.max(...retentionData.map(d => d.rate)).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="font-medium text-green-900">Average Retention</div>
                <div className="text-green-700">
                  {avgRetention.toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <div className="font-medium text-orange-900">Lowest Retention</div>
                <div className="text-orange-700">
                  {Math.min(...retentionData.map(d => d.rate)).toFixed(1)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cohort Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              Cohort Retention Analysis
            </CardTitle>
            <CardDescription>
              Retention rates for different user cohorts over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Cohort Selection */}
              <div className="flex flex-wrap gap-2">
                {data.cohortData.map((cohort) => (
                  <Button
                    key={cohort.cohort}
                    variant={selectedCohort === cohort.cohort ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCohort(
                      selectedCohort === cohort.cohort ? null : cohort.cohort
                    )}
                    className="text-xs"
                  >
                    {cohort.cohort} ({cohort.size} users)
                  </Button>
                ))}
              </div>

              {/* Cohort Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-200">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="border border-gray-200 p-2 text-left text-sm font-medium">
                        Cohort
                      </th>
                      <th className="border border-gray-200 p-2 text-center text-sm font-medium">
                        Size
                      </th>
                      {Array.from({ length: 6 }, (_, i) => (
                        <th key={i} className="border border-gray-200 p-2 text-center text-sm font-medium">
                          Period {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.cohortData.map((cohort) => (
                      <tr 
                        key={cohort.cohort}
                        className={`${
                          selectedCohort === cohort.cohort ? 'bg-blue-50' : 'hover:bg-gray-50'
                        } cursor-pointer`}
                        onClick={() => setSelectedCohort(
                          selectedCohort === cohort.cohort ? null : cohort.cohort
                        )}
                      >
                        <td className="border border-gray-200 p-2 font-medium">
                          {cohort.cohort}
                        </td>
                        <td className="border border-gray-200 p-2 text-center">
                          {cohort.size}
                        </td>
                        {Array.from({ length: 6 }, (_, i) => {
                          const rate = cohort.retention[i];
                          return (
                            <td key={i} className="border border-gray-200 p-1 text-center">
                              {rate !== undefined ? (
                                <span 
                                  className={`px-2 py-1 rounded text-xs font-medium border ${getCohortRetentionClass(rate)}`}
                                >
                                  {rate.toFixed(1)}%
                                </span>
                              ) : (
                                <span className="text-gray-400 text-xs">-</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Selected Cohort Detail */}
              {selectedCohort && (
                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="p-4">
                    <h4 className="font-medium text-blue-900 mb-2">
                      {selectedCohort} Cohort Details
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {(() => {
                        const cohort = data.cohortData.find(c => c.cohort === selectedCohort)!;
                        const finalRetention = cohort.retention[cohort.retention.length - 1];
                        const dropRate = 100 - finalRetention;
                        const activeUsers = Math.round((cohort.size * finalRetention) / 100);
                        
                        return (
                          <>
                            <div>
                              <div className="text-blue-700 font-medium">Initial Size</div>
                              <div className="text-blue-900">{cohort.size} users</div>
                            </div>
                            <div>
                              <div className="text-blue-700 font-medium">Current Retention</div>
                              <div className="text-blue-900">{finalRetention.toFixed(1)}%</div>
                            </div>
                            <div>
                              <div className="text-blue-700 font-medium">Drop Rate</div>
                              <div className="text-blue-900">{dropRate.toFixed(1)}%</div>
                            </div>
                            <div>
                              <div className="text-blue-700 font-medium">Active Users</div>
                              <div className="text-blue-900">{activeUsers} users</div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
};