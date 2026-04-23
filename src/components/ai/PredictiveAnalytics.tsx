import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Brain, TrendingUp, AlertTriangle, Target, Zap, 
  Calendar, DollarSign, Users, BarChart3, Lightbulb 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Prediction {
  id: string;
  type: 'revenue' | 'churn' | 'usage' | 'performance' | 'growth';
  title: string;
  description: string;
  confidence: number;
  timeframe: '1d' | '7d' | '30d' | '90d';
  currentValue: number;
  predictedValue: number;
  trend: 'up' | 'down' | 'stable';
  impact: 'low' | 'medium' | 'high';
  actionItems: string[];
  accuracy: number;
}

interface BusinessMetric {
  name: string;
  current: number;
  predicted: number;
  unit: string;
  change: number;
  trend: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

const PredictiveAnalytics: React.FC = () => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('30d');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const generatePredictions = (): Prediction[] => {
      const basePredictions: Prediction[] = [
        {
          id: '1',
          type: 'revenue',
          title: 'Monthly Revenue Forecast',
          description: 'Based on current growth patterns and market trends, revenue is expected to increase significantly.',
          confidence: 94,
          timeframe: '30d',
          currentValue: 125000,
          predictedValue: 148000,
          trend: 'up',
          impact: 'high',
          actionItems: [
            'Optimize pricing strategy for enterprise clients',
            'Expand premium feature adoption',
            'Focus on high-value customer segments'
          ],
          accuracy: 92
        },
        {
          id: '2',
          type: 'churn',
          title: 'Customer Churn Prediction',
          description: 'AI model identifies potential churn risks and suggests intervention strategies.',
          confidence: 87,
          timeframe: '7d',
          currentValue: 3.2,
          predictedValue: 2.8,
          trend: 'down',
          impact: 'medium',
          actionItems: [
            'Implement proactive support for at-risk accounts',
            'Enhance onboarding experience',
            'Deploy retention campaigns'
          ],
          accuracy: 89
        },
        {
          id: '3',
          type: 'usage',
          title: 'Feature Adoption Forecast',
          description: 'Predicts which features will see increased adoption based on user behavior patterns.',
          confidence: 82,
          timeframe: '30d',
          currentValue: 68,
          predictedValue: 78,
          trend: 'up',
          impact: 'medium',
          actionItems: [
            'Optimize feature discovery flow',
            'Create targeted tutorial content',
            'Implement in-app guidance'
          ],
          accuracy: 85
        },
        {
          id: '4',
          type: 'performance',
          title: 'System Performance Prediction',
          description: 'Forecasts system performance metrics and potential bottlenecks.',
          confidence: 91,
          timeframe: '7d',
          currentValue: 99.2,
          predictedValue: 99.7,
          trend: 'up',
          impact: 'high',
          actionItems: [
            'Scale infrastructure proactively',
            'Optimize database queries',
            'Implement advanced caching'
          ],
          accuracy: 93
        },
        {
          id: '5',
          type: 'growth',
          title: 'User Growth Trajectory',
          description: 'Predicts user acquisition and growth patterns based on current trends.',
          confidence: 88,
          timeframe: '90d',
          currentValue: 15420,
          predictedValue: 22150,
          trend: 'up',
          impact: 'high',
          actionItems: [
            'Scale marketing initiatives',
            'Optimize conversion funnels',
            'Expand to new markets'
          ],
          accuracy: 86
        }
      ];

      return basePredictions.filter(p => 
        selectedTimeframe === 'all' || p.timeframe === selectedTimeframe
      ).filter(p => 
        selectedCategory === 'all' || p.type === selectedCategory
      );
    };

    setPredictions(generatePredictions());
  }, [selectedTimeframe, selectedCategory]);

  const businessMetrics: BusinessMetric[] = [
    {
      name: 'Monthly Recurring Revenue',
      current: 125000,
      predicted: 148000,
      unit: '$',
      change: 18.4,
      trend: 'positive',
      confidence: 94
    },
    {
      name: 'Active Users',
      current: 15420,
      predicted: 18240,
      unit: '',
      change: 18.3,
      trend: 'positive',
      confidence: 88
    },
    {
      name: 'Customer Satisfaction',
      current: 4.2,
      predicted: 4.5,
      unit: '/5',
      change: 7.1,
      trend: 'positive',
      confidence: 82
    },
    {
      name: 'Churn Rate',
      current: 3.2,
      predicted: 2.8,
      unit: '%',
      change: -12.5,
      trend: 'positive',
      confidence: 87
    }
  ];

  const generateNewPredictions = async () => {
    setIsGenerating(true);
    
    // Simulate AI prediction generation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const newPrediction: Prediction = {
      id: Date.now().toString(),
      type: 'performance',
      title: 'Real-time Performance Optimization',
      description: 'AI detected opportunity to improve system performance by 23% through predictive scaling.',
      confidence: 89,
      timeframe: '7d',
      currentValue: 1.8,
      predictedValue: 1.4,
      trend: 'down',
      impact: 'high',
      actionItems: [
        'Implement predictive auto-scaling',
        'Optimize critical path operations',
        'Deploy edge computing resources'
      ],
      accuracy: 91
    };
    
    setPredictions(prev => [newPrediction, ...prev]);
    setIsGenerating(false);
  };

  const getPredictionIcon = (type: Prediction['type']) => {
    switch (type) {
      case 'revenue': return DollarSign;
      case 'churn': return AlertTriangle;
      case 'usage': return BarChart3;
      case 'performance': return Zap;
      case 'growth': return TrendingUp;
      default: return Target;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getImpactBadgeVariant = (impact: string) => {
    switch (impact) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-primary" />
            Predictive Analytics Engine
          </h2>
          <p className="text-muted-foreground mt-2">
            AI-powered business intelligence and future insights
          </p>
        </div>
        <Badge variant="secondary" className="bg-primary/10 text-primary">
          Phase 4: Active
        </Badge>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Select timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Timeframes</SelectItem>
            <SelectItem value="1d">1 Day</SelectItem>
            <SelectItem value="7d">7 Days</SelectItem>
            <SelectItem value="30d">30 Days</SelectItem>
            <SelectItem value="90d">90 Days</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="revenue">Revenue</SelectItem>
            <SelectItem value="churn">Churn</SelectItem>
            <SelectItem value="usage">Usage</SelectItem>
            <SelectItem value="performance">Performance</SelectItem>
            <SelectItem value="growth">Growth</SelectItem>
          </SelectContent>
        </Select>

        <Button 
          onClick={generateNewPredictions}
          disabled={isGenerating}
          className="ml-auto"
        >
          {isGenerating ? (
            <>
              <Brain className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Lightbulb className="w-4 h-4 mr-2" />
              Generate Predictions
            </>
          )}
        </Button>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {businessMetrics.map((metric, index) => (
          <motion.div
            key={metric.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-2xl font-bold">
                  {metric.unit}{metric.predicted.toLocaleString()}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={cn(
                    "font-medium",
                    metric.trend === 'positive' ? 'text-green-600' : 'text-red-600'
                  )}>
                    {metric.change > 0 ? '+' : ''}{metric.change.toFixed(1)}%
                  </span>
                  <span className="text-muted-foreground">
                    {metric.confidence}% confidence
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Current: {metric.unit}{metric.current.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Predictions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatePresence>
          {predictions.map((prediction, index) => {
            const Icon = getPredictionIcon(prediction.type);
            
            return (
              <motion.div
                key={prediction.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Icon className="w-5 h-5 text-primary" />
                        {prediction.title}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant={getImpactBadgeVariant(prediction.impact)}>
                          {prediction.impact} impact
                        </Badge>
                        <Badge variant="outline">
                          {prediction.confidence}% confidence
                        </Badge>
                      </div>
                    </div>
                    <CardDescription>
                      {prediction.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Value</p>
                        <p className="text-xl font-bold">
                          {prediction.type === 'revenue' ? '$' : ''}
                          {prediction.currentValue.toLocaleString()}
                          {prediction.type === 'churn' || prediction.type === 'usage' ? '%' : ''}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Predicted Value</p>
                        <p className={cn(
                          "text-xl font-bold flex items-center gap-1",
                          getTrendColor(prediction.trend)
                        )}>
                          {prediction.type === 'revenue' ? '$' : ''}
                          {prediction.predictedValue.toLocaleString()}
                          {prediction.type === 'churn' || prediction.type === 'usage' ? '%' : ''}
                          <TrendingUp className={cn(
                            "w-4 h-4",
                            prediction.trend === 'down' && 'rotate-180'
                          )} />
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Timeframe</span>
                        <Badge variant="outline" className="text-xs">
                          <Calendar className="w-3 h-3 mr-1" />
                          {prediction.timeframe}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Historical Accuracy</span>
                        <span className="font-medium">{prediction.accuracy}%</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {prediction.actionItems.map((action, actionIndex) => (
                          <li key={actionIndex} className="text-xs text-muted-foreground flex items-start gap-1">
                            <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {predictions.length === 0 && (
        <Card className="text-center p-12">
          <CardContent>
            <Brain className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Predictions Available</h3>
            <p className="text-muted-foreground mb-4">
              Adjust your filters or generate new predictions to see AI insights.
            </p>
            <Button onClick={generateNewPredictions}>
              <Lightbulb className="w-4 h-4 mr-2" />
              Generate Predictions
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PredictiveAnalytics;