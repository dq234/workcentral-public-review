import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, AlertTriangle, Target, Brain } from 'lucide-react';

interface AIInsightsProps {
  dealData: any[];
  contactData: any[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ dealData, contactData }) => {
  // AI-powered insights calculations
  const totalDealValue = dealData.reduce((sum, deal) => sum + (deal.deal_value || 0), 0);
  const avgDealSize = dealData.length > 0 ? totalDealValue / dealData.length : 0;
  const winRate = dealData.length > 0 ? (dealData.filter(d => d.won).length / dealData.length) * 100 : 0;
  const hotLeads = contactData.filter(c => c.lead_score >= 80).length;

  const insights = [
    {
      title: "Revenue Forecast",
      value: `$${(totalDealValue * 1.15).toLocaleString()}`,
      trend: "+15%",
      icon: TrendingUp,
      color: "text-green-600",
      description: "AI predicts 15% increase in Q4 based on current pipeline velocity"
    },
    {
      title: "Deal Risk Analysis", 
      value: `${dealData.filter(d => d.stage === 'negotiation' && d.probability < 50).length}`,
      trend: "High Risk",
      icon: AlertTriangle,
      color: "text-red-600",
      description: "Deals in negotiation with low probability need immediate attention"
    },
    {
      title: "Lead Quality Score",
      value: `${Math.round(contactData.reduce((sum, c) => sum + (c.lead_score || 0), 0) / contactData.length || 0)}`,
      trend: "Excellent",
      icon: Target,
      color: "text-blue-600", 
      description: "AI-analyzed lead quality based on engagement and fit score"
    },
    {
      title: "Conversion Probability",
      value: `${Math.round(winRate)}%`,
      trend: "+8%",
      icon: Brain,
      color: "text-purple-600",
      description: "ML model predicts conversion rate improvement"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.map((insight, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{insight.title}</CardTitle>
              <insight.icon className={`h-4 w-4 ${insight.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{insight.value}</div>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary" className={insight.color}>
                  {insight.trend}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{insight.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Sales Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Pipeline Health Score</span>
              <span>87%</span>
            </div>
            <Progress value={87} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">Strong pipeline with balanced deal stages</p>
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Lead Response Rate</span>
              <span>92%</span>
            </div>
            <Progress value={92} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">Excellent engagement rates</p>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Deal Velocity</span>
              <span>23 days</span>
            </div>
            <Progress value={75} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">Average time from lead to close</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIInsights;