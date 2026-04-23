import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  TrendingDown,
  Target, 
  Calendar,
  DollarSign,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { useAdvancedSales } from '@/hooks/sales/useAdvancedSales';
import { formatCurrency } from '@/utils/currency';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SalesForecastingDashboardProps {
  workspaceId: string;
}

export const SalesForecastingDashboard: React.FC<SalesForecastingDashboardProps> = ({ workspaceId }) => {
  const { forecasting, deals, pipelines, loading } = useAdvancedSales(workspaceId);
  const [selectedPeriod, setSelectedPeriod] = useState('quarterly');

  // Mock data for demonstration - replace with real forecasting data
  const forecastData = [
    { month: 'Jan', predicted: 120000, actual: 115000, confidence: 85 },
    { month: 'Feb', predicted: 135000, actual: 128000, confidence: 82 },
    { month: 'Mar', predicted: 150000, actual: 145000, confidence: 88 },
    { month: 'Apr', predicted: 165000, actual: null, confidence: 75 },
    { month: 'May', predicted: 180000, actual: null, confidence: 70 },
    { month: 'Jun', predicted: 195000, actual: null, confidence: 68 }
  ];

  const pipelineData = [
    { stage: 'Prospecting', value: 450000, deals: 15, color: '#3B82F6' },
    { stage: 'Qualification', value: 320000, deals: 12, color: '#8B5CF6' },
    { stage: 'Proposal', value: 280000, deals: 8, color: '#10B981' },
    { stage: 'Negotiation', value: 180000, deals: 6, color: '#F59E0B' },
    { stage: 'Closing', value: 120000, deals: 4, color: '#EF4444' }
  ];

  const conversionRates = [
    { stage: 'Lead to Qualified', rate: 45, target: 50 },
    { stage: 'Qualified to Proposal', rate: 65, target: 70 },
    { stage: 'Proposal to Negotiation', rate: 75, target: 80 },
    { stage: 'Negotiation to Close', rate: 85, target: 90 }
  ];

  const totalPipelineValue = pipelineData.reduce((sum, stage) => sum + stage.value, 0);
  const weightedValue = pipelineData.reduce((sum, stage, index) => {
    const probability = [0.1, 0.3, 0.5, 0.7, 0.9][index];
    return sum + (stage.value * probability);
  }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Forecasting Overview */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Sales Forecasting</h2>
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Predicted Revenue</span>
            </div>
            <p className="text-2xl font-bold">{formatCurrency(weightedValue)}</p>
            <div className="flex items-center gap-2 mt-2">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-xs text-green-500">+12% vs last quarter</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Pipeline Value</span>
            </div>
            <p className="text-2xl font-bold">{formatCurrency(totalPipelineValue)}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                {pipelineData.reduce((sum, stage) => sum + stage.deals, 0)} deals
              </Badge>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Confidence Level</span>
            </div>
            <p className="text-2xl font-bold">78%</p>
            <Progress value={78} className="h-2 mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Coverage Ratio</span>
            </div>
            <p className="text-2xl font-bold">3.2x</p>
            <p className="text-xs text-muted-foreground">Pipeline vs target</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Forecast Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Revenue Forecast vs Actual
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), '']}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Predicted"
                strokeDasharray="5 5"
              />
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Actual"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* Pipeline Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Pipeline by Stage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pipelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" />
                <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip 
                  formatter={(value: number, name: string, props: any) => [
                    formatCurrency(value),
                    `${props.payload.deals} deals`
                  ]}
                />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Conversion Rates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Conversion Rates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {conversionRates.map((conversion, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{conversion.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{conversion.rate}%</span>
                      <Badge 
                        variant={conversion.rate >= conversion.target ? "default" : "destructive"}
                        className="text-xs"
                      >
                        Target: {conversion.target}%
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Progress value={conversion.rate} className="flex-1" />
                    <Progress 
                      value={conversion.target} 
                      className="flex-1 opacity-30" 
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Forecast Scenarios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Scenario Planning
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-medium text-green-600">Best Case</h4>
              <p className="text-2xl font-bold">{formatCurrency(weightedValue * 1.3)}</p>
              <p className="text-sm text-muted-foreground">95% confidence</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-accent/50">
              <h4 className="font-medium">Most Likely</h4>
              <p className="text-2xl font-bold">{formatCurrency(weightedValue)}</p>
              <p className="text-sm text-muted-foreground">78% confidence</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <h4 className="font-medium text-red-600">Worst Case</h4>
              <p className="text-2xl font-bold">{formatCurrency(weightedValue * 0.7)}</p>
              <p className="text-sm text-muted-foreground">60% confidence</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};