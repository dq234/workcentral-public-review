
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award } from 'lucide-react';

const SalesPerformance: React.FC = () => {
  const salesReps = [
    { name: "Alex Johnson", sales: 48500, quota: 45000, percent: 108 },
    { name: "Maria García", sales: 42750, quota: 45000, percent: 95 },
    { name: "David Smith", sales: 51200, quota: 45000, percent: 114 },
    { name: "Sarah Lee", sales: 39800, quota: 45000, percent: 88 },
    { name: "James Wilson", sales: 43600, quota: 45000, percent: 97 },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Team Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {salesReps.map((rep, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center">
                  <div className="font-medium">{rep.name}</div>
                  {rep.percent >= 100 && (
                    <Award className="h-4 w-4 text-primary ml-1" />
                  )}
                </div>
                <div className="text-sm">${rep.sales.toLocaleString()}</div>
              </div>
              
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    rep.percent >= 100 ? 'bg-green-500' : rep.percent >= 90 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(rep.percent, 100)}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <div>${rep.quota.toLocaleString()} (Quota)</div>
                <div className={`font-medium ${
                  rep.percent >= 100 ? 'text-green-600' : rep.percent >= 90 ? 'text-amber-600' : 'text-red-600'
                }`}>
                  {rep.percent}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SalesPerformance;
