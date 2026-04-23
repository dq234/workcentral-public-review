import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, TrendingDown, Lightbulb, AlertTriangle } from 'lucide-react';

interface AISummaryPanelProps {
  filters: any;
}

export const AISummaryPanel: React.FC<AISummaryPanelProps> = ({ filters }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  // Mock AI insights data
  const insights = [
    {
      type: 'optimization',
      title: 'Office Space Optimization',
      message: "You've used only 20% of your shared desk hours this month. Consider adjusting your booking patterns or downgrading to save costs.",
      severity: 'medium',
      action: 'View Usage Details',
      icon: TrendingDown,
      color: 'text-orange-600'
    },
    {
      type: 'support',
      title: 'Support Efficiency Improvement',
      message: "Support tickets spiked by 40% this week. Consider training your team on common issues or upgrading to premium support.",
      severity: 'high',
      action: 'View Support Analytics',
      icon: AlertTriangle,
      color: 'text-red-600'
    },
    {
      type: 'upsell',
      title: 'Feature Recommendation',
      message: "Based on your usage patterns, upgrading to Advanced CRM workflows could increase your team's productivity by 35%.",
      severity: 'low',
      action: 'Explore Upgrade',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      type: 'achievement',
      title: 'Performance Milestone',
      message: "Congratulations! Your average ticket resolution time improved by 25% this month. Your team is performing excellently.",
      severity: 'positive',
      action: 'View Details',
      icon: Lightbulb,
      color: 'text-blue-600'
    }
  ];

  const generateNewInsights = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setIsGenerating(false);
    }, 2000);
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive">High Priority</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium Priority</Badge>;
      case 'positive':
        return <Badge variant="default">Good News</Badge>;
      default:
        return <Badge variant="outline">Suggestion</Badge>;
    }
  };

  // Key performance indicators
  const kpis = [
    { label: 'Efficiency Score', value: '87%', change: '+5%', trend: 'up' },
    { label: 'Cost Savings', value: '$1,250', change: '+12%', trend: 'up' },
    { label: 'Usage Growth', value: '23%', change: '+8%', trend: 'up' },
    { label: 'Support SLA', value: '94%', change: '-2%', trend: 'down' }
  ];

  return (
    <div className="space-y-6">
      {/* AI Summary Header */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Business Intelligence
            </CardTitle>
            <Button 
              onClick={generateNewInsights}
              disabled={isGenerating}
              size="sm"
              variant="outline"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Refresh Insights
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Quick KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {kpis.map((kpi, index) => (
              <div key={index} className="p-3 rounded-lg bg-white/50 border">
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-bold">{kpi.value}</p>
                  <div className={`flex items-center text-xs ${
                    kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {kpi.change}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            AI-powered insights based on your usage patterns, industry benchmarks, and optimization opportunities.
          </p>
        </CardContent>
      </Card>

      {/* AI Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {insights.map((insight, index) => (
          <Card key={index} className="relative">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full bg-muted ${insight.color}`}>
                  <insight.icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-sm">{insight.title}</h3>
                    {getSeverityBadge(insight.severity)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {insight.message}
                  </p>
                  <Button size="sm" variant="outline" className="text-xs">
                    {insight.action}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Recommendations Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Smart Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Potential Monthly Savings</span>
              </div>
              <Badge variant="default" className="bg-green-600">$380</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Productivity Boost Opportunity</span>
              </div>
              <Badge variant="secondary">+35%</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50 border border-purple-200">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Automation Opportunities</span>
              </div>
              <Badge variant="outline">3 found</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};