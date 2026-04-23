
import React from 'react';
import { Deal } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface DealAnalyticsProps {
  deals: Deal[];
}

const STAGE_COLORS = {
  'lead': '#60a5fa',
  'negotiation': '#fb923c', 
  'proposal': '#a3e635',
  'qualified': '#4ade80',
  'closed-won': '#22c55e',
  'closed-lost': '#ef4444',
};

const DEFAULT_STAGES = ['lead', 'qualified', 'proposal', 'negotiation', 'closed-won', 'closed-lost'];

const DealAnalytics: React.FC<DealAnalyticsProps> = ({ deals }) => {
  // Group deals by stage
  const dealsByStage = deals.reduce((acc, deal) => {
    const stage = deal.stage.toLowerCase();
    if (!acc[stage]) {
      acc[stage] = [];
    }
    acc[stage].push(deal);
    return acc;
  }, {} as Record<string, Deal[]>);
  
  // Calculate value by stage
  const valueByStage = Object.entries(dealsByStage).map(([stage, stageDeals]) => {
    const value = stageDeals.reduce((sum, deal) => sum + deal.value, 0);
    return {
      name: stage.charAt(0).toUpperCase() + stage.slice(1),
      value,
    };
  });
  
  // Calculate total open deal value
  const openDealValue = deals
    .filter(deal => !['closed-won', 'closed-lost'].includes(deal.stage.toLowerCase()))
    .reduce((sum, deal) => sum + deal.value, 0);
  
  // Calculate won and lost deal value
  const wonDealValue = deals
    .filter(deal => deal.stage.toLowerCase() === 'closed-won')
    .reduce((sum, deal) => sum + deal.value, 0);
  
  const lostDealValue = deals
    .filter(deal => deal.stage.toLowerCase() === 'closed-lost')
    .reduce((sum, deal) => sum + deal.value, 0);

  // Create a color map for the pie chart
  const getColor = (stageName: string) => {
    const stage = stageName.toLowerCase();
    return STAGE_COLORS[stage] || '#94a3b8';
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Deal Pipeline</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          {valueByStage.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={valueByStage}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {valueByStage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getColor(entry.name)} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">No deal data available</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Deal Value Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-4">
            <div className="flex justify-between items-center">
              <dt className="font-medium">Open Deal Value</dt>
              <dd className="text-lg font-semibold">{formatCurrency(openDealValue)}</dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="font-medium text-emerald-600">Won Deal Value</dt>
              <dd className="text-lg font-semibold text-emerald-600">{formatCurrency(wonDealValue)}</dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="font-medium text-red-600">Lost Deal Value</dt>
              <dd className="text-lg font-semibold text-red-600">{formatCurrency(lostDealValue)}</dd>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <dt className="font-medium">Total Deals</dt>
              <dd className="text-lg font-semibold">{deals.length}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
};

export default DealAnalytics;
