import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SalesMetrics {
  total_leads: number;
  hot_leads: number;
  total_deals: number;
  total_value: number;
  won_deals: number;
  active_pipeline: number;
  conversion_rate: number;
  avg_deal_size: number;
  activities_count: number;
  win_rate: number;
  error?: string;
}

const SalesMetricsCard: React.FC = () => {
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  // Get workspace ID from user profile
  useEffect(() => {
    const getWorkspaceId = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError('User not authenticated');
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('workspace_id, active_workspace')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
          setError('Could not fetch user workspace');
          return;
        }

        const activeWorkspace = profile?.active_workspace || profile?.workspace_id;
        if (activeWorkspace) {
          setWorkspaceId(activeWorkspace);
        } else {
          setError('No workspace found for user');
        }
      } catch (err) {
        console.error('Error getting workspace:', err);
        setError('Failed to get workspace information');
      }
    };

    getWorkspaceId();
  }, []);

  // Fetch sales metrics
  const fetchMetrics = async () => {
    if (!workspaceId) return;

    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching sales metrics for workspace:', workspaceId);
      
      const { data, error: functionError } = await supabase
        .rpc('get_sales_metrics_safe', { p_workspace_id: workspaceId });

      if (functionError) {
        console.error('Function error:', functionError);
        throw new Error(functionError.message);
      }

      console.log('Sales metrics response:', data);
      
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        const metricsData = data as Record<string, any>;
        setMetrics(metricsData as SalesMetrics);
        
        if (metricsData.error) {
          console.warn('Metrics returned with error:', metricsData.error);
          toast.error('Partial data loaded', {
            description: 'Some metrics may be incomplete due to database issues'
          });
        } else {
          toast.success('Sales metrics loaded successfully');
        }
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      console.error('Error fetching sales metrics:', err);
      setError(err.message || 'Failed to load sales metrics');
      toast.error('Failed to load sales metrics', {
        description: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      fetchMetrics();
    }
  }, [workspaceId]);

  const handleRetry = () => {
    fetchMetrics();
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sales Metrics</CardTitle>
          <CardDescription>Loading your sales data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sales Metrics</CardTitle>
          <CardDescription>Error loading sales data</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
          <Button 
            onClick={handleRetry} 
            className="mt-4" 
            variant="outline"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sales Metrics</CardTitle>
          <CardDescription>No sales data available</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No sales metrics data found. Please check your workspace configuration.
            </AlertDescription>
          </Alert>
          <Button 
            onClick={handleRetry} 
            className="mt-4" 
            variant="outline"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with refresh button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sales Metrics</h2>
          <p className="text-muted-foreground">Real-time sales performance data</p>
        </div>
        <Button 
          onClick={handleRetry} 
          variant="outline" 
          size="sm"
          disabled={loading}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Error notice if metrics contain error */}
      {metrics.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Database Warning: {metrics.error}
          </AlertDescription>
        </Alert>
      )}

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total_leads}</div>
            <div className="text-xs text-muted-foreground">
              {metrics.hot_leads} hot leads
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total_deals}</div>
            <div className="text-xs text-muted-foreground">
              {metrics.won_deals} won deals
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.active_pipeline.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">
              Total: ${metrics.total_value.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.conversion_rate.toFixed(1)}%</div>
            <div className="text-xs text-muted-foreground">
              Win rate: {metrics.win_rate.toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Deal Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Average Deal Size:</span>
                <span className="font-medium">${metrics.avg_deal_size.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Win Rate:</span>
                <Badge variant={metrics.win_rate >= 30 ? 'default' : 'secondary'}>
                  {metrics.win_rate.toFixed(1)}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Activities (30 days):</span>
                <span className="font-medium">{metrics.activities_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Workspace ID:</span>
                <span className="text-xs text-muted-foreground">{workspaceId?.slice(0, 8)}...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SalesMetricsCard;