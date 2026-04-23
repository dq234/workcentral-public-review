import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SourceMetrics } from '@/hooks/recruitment/useRecruitmentAnalytics';

interface SourceChartProps {
  data: SourceMetrics[];
}

const COLORS = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-green-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500'
];

const SourceChart: React.FC<SourceChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Candidate Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No source data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Candidate Sources</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Pie chart representation using segments */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
              {data.reduce((acc, item, index) => {
                const percentage = (item.count / total) * 100;
                const previousPercentage = acc.offset;
                const circumference = 2 * Math.PI * 40;
                const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((previousPercentage / 100) * circumference);

                acc.elements.push(
                  <circle
                    key={item.source}
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    strokeWidth="20"
                    className={COLORS[index % COLORS.length].replace('bg-', 'stroke-')}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                  />
                );
                acc.offset += percentage;
                return acc;
              }, { elements: [] as React.ReactNode[], offset: 0 }).elements}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold">{total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={item.source} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${COLORS[index % COLORS.length]}`} />
                <span className="text-sm font-medium">{item.source}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{item.count}</span>
                {item.conversionRate > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {item.conversionRate}% hired
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default SourceChart;
