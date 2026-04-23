import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Brain, Users, Target, TrendingUp, Eye, Clock, 
  MousePointer, Smartphone, Monitor, Activity 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserBehaviorData {
  userId: string;
  sessionDuration: number;
  clickPatterns: Array<{ x: number; y: number; timestamp: number; element: string }>;
  scrollBehavior: Array<{ position: number; timestamp: number }>;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  preferredFeatures: string[];
  usageIntensity: 'low' | 'medium' | 'high';
  predictedNextAction: string;
  frustrationLevel: number;
  engagementScore: number;
}

interface AnalyticsInsight {
  id: string;
  type: 'behavior' | 'performance' | 'engagement' | 'prediction';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  confidence: number;
  actionable: boolean;
  recommendation: string;
}

const UserBehaviorAnalytics: React.FC = () => {
  const [userBehaviorData] = useState<UserBehaviorData[]>([]);
  const [insights, setInsights] = useState<AnalyticsInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeUserJourney = async () => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
  };

  const aggregatedMetrics = {
    totalUsers: userBehaviorData.length,
    averageEngagement: userBehaviorData.length > 0 
      ? Math.round(userBehaviorData.reduce((acc, user) => acc + user.engagementScore, 0) / userBehaviorData.length) 
      : 0,
    averageSessionDuration: userBehaviorData.length > 0 
      ? Math.round(userBehaviorData.reduce((acc, user) => acc + user.sessionDuration, 0) / userBehaviorData.length / 60000) 
      : 0,
    highEngagementUsers: userBehaviorData.filter(user => user.engagementScore > 70).length,
    mobileUsers: userBehaviorData.filter(user => user.deviceType === 'mobile').length,
    averageFrustration: userBehaviorData.length > 0 
      ? Math.round(userBehaviorData.reduce((acc, user) => acc + user.frustrationLevel, 0) / userBehaviorData.length) 
      : 0
  };

  const deviceBreakdown = {
    desktop: userBehaviorData.filter(user => user.deviceType === 'desktop').length,
    tablet: userBehaviorData.filter(user => user.deviceType === 'tablet').length,
    mobile: userBehaviorData.filter(user => user.deviceType === 'mobile').length
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-primary" />
            AI User Behavior Analytics
          </h2>
          <p className="text-muted-foreground mt-2">
            Real-time user behavior analysis powered by machine learning
          </p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          Phase 4: Active
        </Badge>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{aggregatedMetrics.totalUsers}</div>
              <p className="text-xs text-muted-foreground">No data yet</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{aggregatedMetrics.averageEngagement}%</div>
              <p className="text-xs text-muted-foreground">No data yet</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Session Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{aggregatedMetrics.averageSessionDuration}m</div>
              <p className="text-xs text-muted-foreground">No data yet</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mobile Users</CardTitle>
              <Smartphone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{aggregatedMetrics.totalUsers > 0 ? Math.round((aggregatedMetrics.mobileUsers / aggregatedMetrics.totalUsers) * 100) : 0}%</div>
              <p className="text-xs text-muted-foreground">No data yet</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              AI-Generated Insights
            </CardTitle>
            <CardDescription>
              Machine learning insights from user behavior patterns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No insights available yet. Run AI analysis to generate insights.</p>
            ) : (
              insights.slice(0, 3).map((insight, index) => (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{insight.title}</h4>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={insight.impact === 'high' ? 'destructive' : insight.impact === 'medium' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {insight.impact} impact
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {insight.confidence}% confidence
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{insight.description}</p>
                  {insight.actionable && (
                    <div className="pt-2 border-t">
                      <p className="text-xs font-medium text-primary">Recommendation:</p>
                      <p className="text-xs text-muted-foreground">{insight.recommendation}</p>
                    </div>
                  )}
                </motion.div>
              ))
            )}
            <Button 
              onClick={analyzeUserJourney} 
              disabled={isAnalyzing}
              className="w-full"
            >
              {isAnalyzing ? (
                <>
                  <Activity className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Journeys...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Run AI Analysis
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Device Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5" />
              Device & Platform Analytics
            </CardTitle>
            <CardDescription>
              User distribution across devices and platforms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {['desktop', 'mobile', 'tablet'].map((device) => {
                const count = deviceBreakdown[device as keyof typeof deviceBreakdown];
                const total = aggregatedMetrics.totalUsers || 1;
                const pct = Math.round((count / total) * 100);
                const Icon = device === 'desktop' ? Monitor : device === 'mobile' ? Smartphone : () => <div className="w-4 h-4 border-2 border-muted-foreground rounded-sm" />;
                return (
                  <div key={device} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      <span className="text-sm capitalize">{device}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${aggregatedMetrics.totalUsers > 0 ? pct : 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {aggregatedMetrics.totalUsers > 0 ? pct : 0}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t space-y-2">
              <h4 className="font-medium text-sm">Key Behavioral Patterns</h4>
              <p className="text-xs text-muted-foreground">No behavioral data available yet.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserBehaviorAnalytics;
