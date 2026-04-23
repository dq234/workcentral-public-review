import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  Users,
  Briefcase,
  UserCheck,
  Target
} from 'lucide-react';
import { usePlacementForecasts, useGenerateForecast } from '../hooks/useAIPlacement';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ForecastDashboardProps {
  tenantId: string;
}

const ForecastDashboard: React.FC<ForecastDashboardProps> = ({ tenantId }) => {
  const { data: forecasts, isLoading, refetch } = usePlacementForecasts(tenantId);
  const generateForecast = useGenerateForecast();

  // Get cohorts for forecast generation
  const { data: cohorts } = useQuery({
    queryKey: ['cohorts-for-forecast', tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learn_cohorts')
        .select('id, name')
        .eq('tenant_id', tenantId)
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!tenantId,
  });

  const handleGenerateForecast = async (scopeType: 'cohort' | 'course' | 'partner_employer', scopeId: string) => {
    await generateForecast.mutateAsync({
      tenantId,
      scopeType,
      scopeId,
      horizonDays: 30,
    });
    refetch();
  };

  const getRiskBadge = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'high':
        return <Badge variant="destructive">High Risk</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Medium Risk</Badge>;
      case 'low':
        return <Badge variant="outline" className="text-green-600 border-green-600">Low Risk</Badge>;
    }
  };

  const getScopeLabel = (scopeType: string) => {
    switch (scopeType) {
      case 'cohort':
        return <Badge variant="outline"><Users className="h-3 w-3 mr-1" />Cohort</Badge>;
      case 'course':
        return <Badge variant="outline"><Target className="h-3 w-3 mr-1" />Course</Badge>;
      case 'partner_employer':
        return <Badge variant="outline"><Briefcase className="h-3 w-3 mr-1" />Employer</Badge>;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading forecasts...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Generate */}
      {cohorts && cohorts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Generate New Forecast
            </CardTitle>
            <CardDescription>
              Select a cohort to generate placement predictions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {cohorts.map((cohort) => (
                <Button
                  key={cohort.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerateForecast('cohort', cohort.id)}
                  disabled={generateForecast.isPending}
                >
                  {generateForecast.isPending ? (
                    <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                  ) : (
                    <TrendingUp className="mr-2 h-3 w-3" />
                  )}
                  {cohort.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Forecast Grid */}
      {!forecasts || forecasts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No forecasts generated yet. Select a cohort above to generate placement predictions.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {forecasts.map((forecast) => (
            <Card key={forecast.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  {getScopeLabel(forecast.scope_type)}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Confidence:</span>
                    <Badge variant="outline">{forecast.confidence}%</Badge>
                  </div>
                </div>
                <CardTitle className="text-lg mt-2">
                  {forecast.horizon_days}-Day Forecast
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Predictions */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {forecast.predictions?.expected_applications || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Expected Apps</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {forecast.predictions?.expected_interviews || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Expected Interviews</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {forecast.predictions?.expected_hires || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Expected Hires</div>
                  </div>
                </div>

                {/* Conversion Rates */}
                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Apply Rate</span>
                      <span>{forecast.predictions?.apply_rate || 0}%</span>
                    </div>
                    <Progress value={forecast.predictions?.apply_rate || 0} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Interview Rate</span>
                      <span>{forecast.predictions?.interview_rate || 0}%</span>
                    </div>
                    <Progress value={forecast.predictions?.interview_rate || 0} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Hire Rate</span>
                      <span>{forecast.predictions?.hire_rate || 0}%</span>
                    </div>
                    <Progress value={forecast.predictions?.hire_rate || 0} className="h-2" />
                  </div>
                </div>

                <Separator className="my-4" />

                {/* Risk Flags */}
                {forecast.risk_flags && forecast.risk_flags.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      Risk Flags
                    </div>
                    {forecast.risk_flags.map((flag, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm">
                        {getRiskBadge(flag.level)}
                        <div>
                          <p className="font-medium">{flag.message}</p>
                          <p className="text-xs text-muted-foreground">{flag.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Drivers */}
                <details className="mt-4">
                  <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
                    View drivers
                  </summary>
                  <div className="mt-2 p-3 bg-muted/50 rounded-md text-xs space-y-1">
                    <div className="flex justify-between">
                      <span>Avg Readiness Score:</span>
                      <span>{forecast.drivers?.avg_readiness_score || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cohort Size:</span>
                      <span>{forecast.drivers?.cohort_size || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Employer Response Rate:</span>
                      <span>{forecast.drivers?.employer_response_rate || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Historical Conversion:</span>
                      <span>{forecast.drivers?.historical_conversion || 0}%</span>
                    </div>
                  </div>
                </details>

                <div className="mt-4 text-xs text-muted-foreground">
                  Generated: {new Date(forecast.created_at).toLocaleString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ForecastDashboard;
