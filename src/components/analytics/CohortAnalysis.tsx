import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { Users, TrendingUp, Calendar, Layers } from 'lucide-react';

// Generate cohort retention data
const generateCohortData = (months: number) => {
  const cohorts: { cohort: string; size: number; retention: number[] }[] = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();

  for (let i = months - 1; i >= 0; i--) {
    const monthIdx = (currentMonth - i + 12) % 12;
    const size = Math.floor(Math.random() * 200) + 100;
    const retention: number[] = [100];

    for (let j = 1; j <= i; j++) {
      const prevRate = retention[j - 1];
      const drop = j === 1 ? Math.random() * 25 + 15 : Math.random() * 12 + 3;
      retention.push(Math.max(5, Math.round((prevRate - drop) * 10) / 10));
    }

    cohorts.push({
      cohort: `${monthNames[monthIdx]} 2026`,
      size,
      retention,
    });
  }
  return cohorts;
};

const getRetentionColor = (value: number): string => {
  if (value >= 80) return 'bg-green-600 text-white';
  if (value >= 60) return 'bg-green-500 text-white';
  if (value >= 40) return 'bg-yellow-500 text-white';
  if (value >= 20) return 'bg-orange-500 text-white';
  return 'bg-red-500 text-white';
};

export const CohortAnalysis: React.FC = () => {
  const [cohortType, setCohortType] = useState<'retention' | 'revenue' | 'engagement'>('retention');
  const [timeRange, setTimeRange] = useState('6');
  const cohortData = generateCohortData(parseInt(timeRange));

  // Prepare line chart data for retention curves
  const retentionCurves = cohortData.slice(-4).map(c => ({
    name: c.cohort,
    data: c.retention.map((r, i) => ({ month: `M${i}`, rate: r })),
  }));

  const maxPeriods = Math.max(...cohortData.map(c => c.retention.length));

  // Average retention by period
  const avgRetention = Array.from({ length: maxPeriods }, (_, i) => {
    const values = cohortData.filter(c => c.retention[i] !== undefined).map(c => c.retention[i]);
    return {
      period: `Month ${i}`,
      avg: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10,
      count: values.length,
    };
  });

  const overallRetention = avgRetention[avgRetention.length - 1]?.avg || 0;
  const monthOneRetention = avgRetention[1]?.avg || 0;
  const totalUsers = cohortData.reduce((sum, c) => sum + c.size, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Layers className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold">Cohort Analysis</h2>
            <p className="text-sm text-muted-foreground">Time-based retention and engagement patterns</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Select value={cohortType} onValueChange={(v: any) => setCohortType(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="retention">Retention</SelectItem>
              <SelectItem value="revenue">Revenue</SelectItem>
              <SelectItem value="engagement">Engagement</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 Months</SelectItem>
              <SelectItem value="6">6 Months</SelectItem>
              <SelectItem value="9">9 Months</SelectItem>
              <SelectItem value="12">12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Total Cohort Users</span>
            </div>
            <p className="text-2xl font-bold">{totalUsers.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-xs text-muted-foreground">Month 1 Retention</span>
            </div>
            <p className="text-2xl font-bold">{monthOneRetention}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-xs text-muted-foreground">Cohorts Tracked</span>
            </div>
            <p className="text-2xl font-bold">{cohortData.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-4 w-4 text-purple-600" />
              <span className="text-xs text-muted-foreground">Long-term Retention</span>
            </div>
            <p className="text-2xl font-bold">{overallRetention}%</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="heatmap">
        <TabsList>
          <TabsTrigger value="heatmap">Retention Heatmap</TabsTrigger>
          <TabsTrigger value="curves">Retention Curves</TabsTrigger>
          <TabsTrigger value="average">Average Retention</TabsTrigger>
        </TabsList>

        {/* Heatmap Table */}
        <TabsContent value="heatmap">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {cohortType.charAt(0).toUpperCase() + cohortType.slice(1)} Cohort Heatmap
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left p-2 font-medium text-muted-foreground">Cohort</th>
                    <th className="text-center p-2 font-medium text-muted-foreground">Users</th>
                    {Array.from({ length: maxPeriods }, (_, i) => (
                      <th key={i} className="text-center p-2 font-medium text-muted-foreground min-w-[60px]">
                        M{i}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cohortData.map((cohort) => (
                    <tr key={cohort.cohort} className="border-t border-border">
                      <td className="p-2 font-medium whitespace-nowrap">{cohort.cohort}</td>
                      <td className="p-2 text-center text-muted-foreground">{cohort.size}</td>
                      {Array.from({ length: maxPeriods }, (_, i) => (
                        <td key={i} className="p-1 text-center">
                          {cohort.retention[i] !== undefined ? (
                            <span className={`inline-block w-full px-2 py-1 rounded text-xs font-medium ${getRetentionColor(cohort.retention[i])}`}>
                              {cohort.retention[i]}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground/30">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Retention Curves */}
        <TabsContent value="curves">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Retention Curves by Cohort</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="month"
                    type="category"
                    allowDuplicatedCategory={false}
                  />
                  <YAxis domain={[0, 100]} label={{ value: 'Retention %', angle: -90, position: 'insideLeft' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))',
                    }}
                  />
                  <Legend />
                  {retentionCurves.map((curve, idx) => {
                    const colors = ['hsl(var(--primary))', '#22c55e', '#3b82f6', '#f59e0b'];
                    return (
                      <Line
                        key={curve.name}
                        data={curve.data}
                        dataKey="rate"
                        name={curve.name}
                        stroke={colors[idx % colors.length]}
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Average Retention */}
        <TabsContent value="average">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Average Retention by Period</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={avgRetention} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="period" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))',
                    }}
                  />
                  <Bar dataKey="avg" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Avg Retention %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CohortAnalysis;
