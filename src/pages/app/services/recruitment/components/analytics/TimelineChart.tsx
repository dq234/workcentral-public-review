import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TimelineMetrics } from '@/hooks/recruitment/useRecruitmentAnalytics';

interface TimelineChartProps {
  data: TimelineMetrics[];
}

const TimelineChart: React.FC<TimelineChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Hiring Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No timeline data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxApplications = Math.max(...data.map(d => d.applications), 1);
  const maxHires = Math.max(...data.map(d => d.hires), 1);
  const maxValue = Math.max(maxApplications, maxHires);
  const chartHeight = 160;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Hiring Trends</CardTitle>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-muted-foreground">Applications</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">Hires</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-6 w-8 flex flex-col justify-between text-xs text-muted-foreground">
            <span>{maxValue}</span>
            <span>{Math.round(maxValue / 2)}</span>
            <span>0</span>
          </div>

          {/* Chart area */}
          <div className="ml-10">
            <div 
              className="flex items-end justify-between gap-2"
              style={{ height: chartHeight }}
            >
              {data.map((item, index) => {
                const appHeight = maxValue > 0 ? (item.applications / maxValue) * chartHeight : 0;
                const hireHeight = maxValue > 0 ? (item.hires / maxValue) * chartHeight : 0;

                return (
                  <div key={index} className="flex-1 flex items-end justify-center gap-1">
                    <div className="flex flex-col items-center gap-1 flex-1">
                      <div 
                        className="w-full max-w-6 bg-primary rounded-t transition-all duration-500"
                        style={{ height: Math.max(appHeight, 2) }}
                        title={`${item.applications} applications`}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1 flex-1">
                      <div 
                        className="w-full max-w-6 bg-emerald-500 rounded-t transition-all duration-500"
                        style={{ height: Math.max(hireHeight, 2) }}
                        title={`${item.hires} hires`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              {data.map((item, index) => (
                <div key={index} className="flex-1 text-center">
                  {item.date}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t">
          <div className="text-center">
            <p className="text-2xl font-bold">
              {data.reduce((sum, d) => sum + d.applications, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Applications (6mo)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.reduce((sum, d) => sum + d.hires, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Hires (6mo)</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TimelineChart;
