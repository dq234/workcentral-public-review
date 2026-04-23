import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Activity, Zap, TrendingUp } from 'lucide-react';

const Phase2CompletionSummary: React.FC = () => {
  const achievements = [
    {
      category: 'Sales HQ Enhancement',
      status: 'completed',
      features: [
        'Enhanced Sales Analytics with AI forecasting',
        'Cross-module integration hub',
        'Advanced automation engine',
        'Real-time activity feeds'
      ]
    },
    {
      category: 'Legal HQ Consolidation',
      status: 'completed',
      features: [
        'Removed duplicate implementations',
        'Unified legal operations',
        'Fixed routing conflicts',
        'Streamlined architecture'
      ]
    },
    {
      category: 'Reception & Visitors Enhancement',
      status: 'completed',
      features: [
        'Comprehensive visitor management',
        'Security access control',
        'Real-time tracking',
        'Analytics dashboard'
      ]
    },
    {
      category: 'Cross-Module Integration',
      status: 'completed',
      features: [
        'Real-time data synchronization',
        'Module status monitoring',
        'Quick cross-module actions',
        'Live activity notifications'
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <CheckCircle className="h-16 w-16 text-primary mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-primary">Phase 2 Complete!</h2>
        <p className="text-muted-foreground">Enhanced all modules with advanced features</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.map((achievement, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  {achievement.category}
                </span>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {achievement.status}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {achievement.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Key Improvements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-accent/20 rounded-lg">
              <Zap className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">Real-time Features</h3>
              <p className="text-sm text-muted-foreground">Live data sync across all modules</p>
            </div>
            <div className="text-center p-4 bg-secondary rounded-lg">
              <Activity className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">Cross-Module Integration</h3>
              <p className="text-sm text-muted-foreground">Seamless data flow and collaboration</p>
            </div>
            <div className="text-center p-4 bg-accent/10 rounded-lg">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">Advanced Analytics</h3>
              <p className="text-sm text-muted-foreground">AI-powered insights and predictions</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Phase2CompletionSummary;