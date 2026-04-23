import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, TrendingDown, AlertTriangle, Target, Brain, Zap, RefreshCw, Inbox, Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface PredictiveAnalyticsProps {
  className?: string;
}

export const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({ className }) => {
  const { user } = useAuth();

  const { data: predictions = [], isLoading } = useQuery({
    queryKey: ['ai-predictions-crm'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_predictions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const churnPredictions = predictions.filter(p => p.prediction_type === 'churn' || p.prediction_type === 'retention');
  const opportunityPredictions = predictions.filter(p => p.prediction_type === 'opportunity' || p.prediction_type === 'revenue');

  const totalRisk = churnPredictions.reduce((sum, p) => sum + (p.predicted_value || 0), 0);
  const totalOpportunity = opportunityPredictions.reduce((sum, p) => sum + (p.predicted_value || 0), 0);
  const avgConfidence = predictions.length > 0 
    ? predictions.reduce((sum, p) => sum + (p.confidence_score || 0), 0) / predictions.length 
    : 0;

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-96", className)}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Brain className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Predictive Analytics</h2>
            <p className="text-muted-foreground">AI-powered insights for smarter decisions</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center gap-3"><AlertTriangle className="h-8 w-8 text-red-500" /><div><p className="text-sm text-muted-foreground">Revenue at Risk</p><p className="text-xl font-bold">₦{(totalRisk / 1000000).toFixed(1)}M</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-3"><Target className="h-8 w-8 text-green-500" /><div><p className="text-sm text-muted-foreground">Opportunity Value</p><p className="text-xl font-bold">₦{(totalOpportunity / 1000000).toFixed(1)}M</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-3"><TrendingDown className="h-8 w-8 text-orange-500" /><div><p className="text-sm text-muted-foreground">Predictions</p><p className="text-xl font-bold">{predictions.length}</p></div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-3"><TrendingUp className="h-8 w-8 text-blue-500" /><div><p className="text-sm text-muted-foreground">Avg Confidence</p><p className="text-xl font-bold">{(avgConfidence * 100).toFixed(1)}%</p></div></div></CardContent></Card>
      </div>

      {predictions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No predictions available</h3>
            <p className="text-muted-foreground">AI predictions will appear here as data is analyzed</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-red-500" />Risk Predictions</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {churnPredictions.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No risk predictions</p>
              ) : churnPredictions.map(p => (
                <div key={p.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{p.prediction_type}</h4>
                      <p className="text-sm text-muted-foreground">{p.department || 'General'}</p>
                      {p.predicted_value && <p className="text-sm font-medium">Value: ₦{(p.predicted_value / 1000).toFixed(0)}K</p>}
                    </div>
                    <Badge variant="destructive">{((p.confidence_score || 0) * 100).toFixed(0)}%</Badge>
                  </div>
                  <Progress value={(p.confidence_score || 0) * 100} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-green-500" />Growth Opportunities</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {opportunityPredictions.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No opportunity predictions</p>
              ) : opportunityPredictions.map(p => (
                <div key={p.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{p.prediction_type}</h4>
                      {p.predicted_value && <p className="text-sm font-medium">Estimated: ₦{(p.predicted_value / 1000).toFixed(0)}K</p>}
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">{((p.confidence_score || 0) * 100).toFixed(0)}</div>
                      <p className="text-xs text-muted-foreground">Score</p>
                    </div>
                  </div>
                  <Progress value={(p.confidence_score || 0) * 100} className="h-2" />
                  {p.timeframe && (
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>Timeframe: {p.timeframe}</span>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
