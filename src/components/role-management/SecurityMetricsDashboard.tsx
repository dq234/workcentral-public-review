import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  Activity,
  Users,
  Lock,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download
} from 'lucide-react';
import { useRoleAudit } from '@/hooks/useRoleAudit';

interface SecurityTrend {
  date: string;
  score: number;
  criticalIssues: number;
  resolvedIssues: number;
}

const SecurityMetricsDashboard: React.FC = () => {
  const { metrics, auditResults, isLoading, runSecurityAudit, generateComplianceReport } = useRoleAudit();
  const [trends, setTrends] = useState<SecurityTrend[]>([]);
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    // Generate mock trend data
    const generateTrends = () => {
      const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
      const trends: SecurityTrend[] = [];
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        trends.push({
          date: date.toISOString().split('T')[0],
          score: Math.floor(Math.random() * 20) + 80, // 80-100 range
          criticalIssues: Math.floor(Math.random() * 5),
          resolvedIssues: Math.floor(Math.random() * 10)
        });
      }
      
      setTrends(trends);
    };

    generateTrends();
  }, [timeframe]);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreStatus = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Poor';
  };

  const currentScore = metrics?.complianceScore || 0;
  const previousScore = trends.length > 1 ? trends[trends.length - 2].score : currentScore;
  const scoreChange = currentScore - previousScore;

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(currentScore)}`}>
              {currentScore}%
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {scoreChange > 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-green-500">+{scoreChange}%</span>
                </>
              ) : scoreChange < 0 ? (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="text-red-500">{scoreChange}%</span>
                </>
              ) : (
                <span>No change</span>
              )}
              <span>from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalUsers || 0}</div>
            <p className="text-xs text-muted-foreground">
              Across {metrics?.activeRoles || 0} roles
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {metrics?.criticalIssues || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Audit</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.lastAuditDate ? 
                new Date(metrics.lastAuditDate).toLocaleDateString() : 
                'Never'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Security assessment
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Security Score Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Security Score Breakdown
          </CardTitle>
          <CardDescription>
            Current security posture: {getScoreStatus(currentScore)}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Access Control</span>
                <span>85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Authentication</span>
                <span>92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Authorization</span>
                <span>78%</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Audit & Compliance</span>
                <span>88%</span>
              </div>
              <Progress value={88} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              onClick={() => runSecurityAudit('comprehensive')} 
              disabled={isLoading}
              className="w-full"
            >
              <Shield className="h-4 w-4 mr-2" />
              {isLoading ? 'Running Audit...' : 'Run Security Audit'}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={generateComplianceReport}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Generate Compliance Report
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {auditResults.slice(0, 3).map((result, index) => (
                <div key={result.id} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5">
                    {result.status === 'completed' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">
                      {result.audit_type.replace('_', ' ').toUpperCase()} audit
                    </p>
                    <p className="text-muted-foreground">
                      {new Date(result.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant={result.severity_score > 20 ? 'destructive' : 'default'}>
                    Score: {100 - result.severity_score}%
                  </Badge>
                </div>
              ))}
              
              {auditResults.length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No recent audit activity
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trends Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Security Trends
              </CardTitle>
              <CardDescription>
                Security score evolution over time
              </CardDescription>
            </div>
            
            <div className="flex gap-1">
              {(['7d', '30d', '90d'] as const).map((period) => (
                <Button
                  key={period}
                  variant={timeframe === period ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTimeframe(period)}
                >
                  {period}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Simple trend visualization - in a real app, you'd use a charting library */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Lowest: {Math.min(...trends.map(t => t.score))}%</span>
              <span>Average: {Math.round(trends.reduce((sum, t) => sum + t.score, 0) / trends.length)}%</span>
              <span>Highest: {Math.max(...trends.map(t => t.score))}%</span>
            </div>
            
            <div className="flex items-end gap-1 h-32">
              {trends.map((trend, index) => (
                <div
                  key={trend.date}
                  className="flex-1 bg-primary opacity-70 hover:opacity-100 transition-opacity"
                  style={{ height: `${(trend.score / 100) * 100}%` }}
                  title={`${trend.date}: ${trend.score}%`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecurityMetricsDashboard;