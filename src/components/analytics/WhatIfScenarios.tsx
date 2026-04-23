import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Lightbulb, TrendingUp, DollarSign, Users, RotateCcw, Save } from 'lucide-react';

interface ScenarioParam {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  baseline: number;
  value: number;
}

const defaultParams: ScenarioParam[] = [
  { id: 'revenue_growth', label: 'Revenue Growth Rate', unit: '%', min: -10, max: 50, step: 1, baseline: 15, value: 15 },
  { id: 'churn_rate', label: 'Customer Churn Rate', unit: '%', min: 0, max: 30, step: 0.5, baseline: 8, value: 8 },
  { id: 'cac', label: 'Customer Acquisition Cost', unit: '$', min: 50, max: 500, step: 10, baseline: 200, value: 200 },
  { id: 'ltv_multiplier', label: 'LTV Multiplier', unit: 'x', min: 0.5, max: 5, step: 0.1, baseline: 3.2, value: 3.2 },
  { id: 'headcount_growth', label: 'Headcount Growth', unit: '%', min: -5, max: 30, step: 1, baseline: 10, value: 10 },
  { id: 'marketing_budget', label: 'Marketing Budget Change', unit: '%', min: -50, max: 100, step: 5, baseline: 0, value: 0 },
];

const projectFinancials = (params: ScenarioParam[]) => {
  const getParam = (id: string) => params.find(p => p.id === id)?.value || 0;
  const revenueGrowth = getParam('revenue_growth') / 100;
  const churnRate = getParam('churn_rate') / 100;
  const cac = getParam('cac');
  const ltvMult = getParam('ltv_multiplier');
  const headcountGrowth = getParam('headcount_growth') / 100;
  const marketingChange = getParam('marketing_budget') / 100;

  const baseRevenue = 2_400_000;
  const baseCustomers = 1200;
  const baseHeadcount = 85;
  const baseMarketing = 480_000;

  const months = 12;
  const data = [];
  let revenue = baseRevenue / 12;
  let customers = baseCustomers;
  let headcount = baseHeadcount;

  for (let m = 1; m <= months; m++) {
    const newCustomers = Math.round(customers * (revenueGrowth / 12 + marketingChange * 0.3 / 12));
    const churnedCustomers = Math.round(customers * (churnRate / 12));
    customers = customers + newCustomers - churnedCustomers;
    revenue = revenue * (1 + revenueGrowth / 12);
    headcount = Math.round(headcount * (1 + headcountGrowth / 12));

    const marketingSpend = (baseMarketing / 12) * (1 + marketingChange);
    const revenuePerCustomer = revenue / Math.max(1, customers) * 12;
    const ltv = revenuePerCustomer * ltvMult;
    const netRevenue = revenue - marketingSpend - (headcount * 6000);
    
    data.push({
      month: `M${m}`,
      revenue: Math.round(revenue),
      customers,
      headcount,
      profit: Math.round(netRevenue),
      ltv: Math.round(ltv),
      cacRatio: Math.round((ltv / Math.max(1, cac)) * 10) / 10,
    });
  }
  return data;
};

export const WhatIfScenarios: React.FC = () => {
  const [params, setParams] = useState<ScenarioParam[]>(defaultParams);
  const [savedScenarios, setSavedScenarios] = useState<{ name: string; params: ScenarioParam[] }[]>([]);

  const scenarioData = useMemo(() => projectFinancials(params), [params]);
  const baselineData = useMemo(() => projectFinancials(defaultParams), []);

  const updateParam = (id: string, value: number) => {
    setParams(prev => prev.map(p => p.id === id ? { ...p, value } : p));
  };

  const resetAll = () => setParams(defaultParams);

  const saveScenario = () => {
    const name = `Scenario ${savedScenarios.length + 1}`;
    setSavedScenarios(prev => [...prev, { name, params: [...params] }]);
  };

  const endMonth = scenarioData[scenarioData.length - 1];
  const baseEnd = baselineData[baselineData.length - 1];
  const revenueDelta = endMonth.revenue - baseEnd.revenue;
  const customerDelta = endMonth.customers - baseEnd.customers;
  const profitDelta = endMonth.profit - baseEnd.profit;

  const hasChanges = params.some(p => p.value !== p.baseline);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Lightbulb className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold">What-If Scenario Simulator</h2>
            <p className="text-sm text-muted-foreground">Adjust parameters and see projected impact in real-time</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={resetAll} disabled={!hasChanges}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button size="sm" onClick={saveScenario} disabled={!hasChanges}>
            <Save className="mr-2 h-4 w-4" />
            Save Scenario
          </Button>
        </div>
      </div>

      {/* Impact Summary */}
      {hasChanges && (
        <div className="grid grid-cols-3 gap-4">
          <Card className={revenueDelta >= 0 ? 'border-green-200' : 'border-destructive/30'}>
            <CardContent className="pt-4 pb-3 px-4">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="h-4 w-4" />
                <span className="text-xs text-muted-foreground">Revenue Impact (M12)</span>
              </div>
              <p className={`text-xl font-bold ${revenueDelta >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {revenueDelta >= 0 ? '+' : ''}{(revenueDelta / 1000).toFixed(1)}K
              </p>
            </CardContent>
          </Card>
          <Card className={customerDelta >= 0 ? 'border-green-200' : 'border-destructive/30'}>
            <CardContent className="pt-4 pb-3 px-4">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4" />
                <span className="text-xs text-muted-foreground">Customer Impact</span>
              </div>
              <p className={`text-xl font-bold ${customerDelta >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {customerDelta >= 0 ? '+' : ''}{customerDelta}
              </p>
            </CardContent>
          </Card>
          <Card className={profitDelta >= 0 ? 'border-green-200' : 'border-destructive/30'}>
            <CardContent className="pt-4 pb-3 px-4">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs text-muted-foreground">Profit Impact (M12)</span>
              </div>
              <p className={`text-xl font-bold ${profitDelta >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {profitDelta >= 0 ? '+' : ''}{(profitDelta / 1000).toFixed(1)}K
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Parameter Controls */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Scenario Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {params.map(param => (
              <div key={param.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">{param.label}</label>
                  <Badge variant={param.value !== param.baseline ? 'default' : 'secondary'} className="text-xs">
                    {param.value}{param.unit}
                  </Badge>
                </div>
                <Slider
                  value={[param.value]}
                  onValueChange={([v]) => updateParam(param.id, v)}
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{param.min}{param.unit}</span>
                  <span className="text-muted-foreground/60">Baseline: {param.baseline}{param.unit}</span>
                  <span>{param.max}{param.unit}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="revenue">
            <TabsList>
              <TabsTrigger value="revenue">Revenue</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="profit">Profit</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
            </TabsList>

            <TabsContent value="revenue">
              <Card>
                <CardHeader><CardTitle className="text-base">Projected Monthly Revenue</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
                      <Legend />
                      <Line data={baselineData} dataKey="revenue" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" name="Baseline" dot={false} />
                      <Line data={scenarioData} dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} name="Scenario" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="customers">
              <Card>
                <CardHeader><CardTitle className="text-base">Customer Count Projection</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                      <Legend />
                      <Line data={baselineData} dataKey="customers" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 5" name="Baseline" dot={false} />
                      <Line data={scenarioData} dataKey="customers" stroke="#3b82f6" strokeWidth={2} name="Scenario" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="profit">
              <Card>
                <CardHeader><CardTitle className="text-base">Net Profit Projection</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={scenarioData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
                      <Bar dataKey="profit" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Net Profit" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="comparison">
              <Card>
                <CardHeader><CardTitle className="text-base">LTV:CAC Ratio Over Time</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={scenarioData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                      <Legend />
                      <Line dataKey="cacRatio" stroke="#22c55e" strokeWidth={2} name="LTV:CAC Ratio" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Saved Scenarios */}
          {savedScenarios.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Saved Scenarios</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {savedScenarios.map((s, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="justify-start h-auto py-3"
                      onClick={() => setParams(s.params)}
                    >
                      <div className="text-left">
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.params.filter(p => p.value !== p.baseline).length} params changed
                        </p>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatIfScenarios;
