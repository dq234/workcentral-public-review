import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PipelineMetrics } from '@/hooks/recruitment/useRecruitmentAnalytics';

interface PipelineChartProps {
  data: PipelineMetrics | null;
}

const STAGES = [
  { key: 'new', label: 'New', color: 'bg-blue-500' },
  { key: 'screening', label: 'Screening', color: 'bg-yellow-500' },
  { key: 'interview', label: 'Interview', color: 'bg-purple-500' },
  { key: 'offer', label: 'Offer', color: 'bg-green-500' },
  { key: 'hired', label: 'Hired', color: 'bg-emerald-500' },
  { key: 'rejected', label: 'Rejected', color: 'bg-red-400' }
] as const;

const PipelineChart: React.FC<PipelineChartProps> = ({ data }) => {
  if (!data) return null;

  const total = Object.values(data).reduce((sum, val) => sum + val, 0);
  const maxValue = Math.max(...Object.values(data), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Pipeline Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {STAGES.map(stage => {
            const value = data[stage.key];
            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
            const width = maxValue > 0 ? (value / maxValue) * 100 : 0;

            return (
              <div key={stage.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{stage.label}</span>
                  <span className="text-muted-foreground">
                    {value} ({percentage}%)
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${stage.color} rounded-full transition-all duration-500`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Total Candidates</span>
            <span className="text-lg font-bold">{total}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PipelineChart;
