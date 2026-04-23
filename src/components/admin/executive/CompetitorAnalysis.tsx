
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { TrendingUp, Eye, Shield, Award } from 'lucide-react';

const CompetitorAnalysis: React.FC = () => {
  const competitorData = [
    { metric: 'Pricing', workcentral: 85, competitor1: 75, competitor2: 70 },
    { metric: 'Features', workcentral: 90, competitor1: 80, competitor2: 85 },
    { metric: 'Support', workcentral: 95, competitor1: 70, competitor2: 75 },
    { metric: 'Market Share', workcentral: 15, competitor1: 25, competitor2: 20 },
    { metric: 'Innovation', workcentral: 88, competitor1: 65, competitor2: 72 },
    { metric: 'Customer Satisfaction', workcentral: 92, competitor1: 78, competitor2: 81 }
  ];

  const competitorInsights = [
    {
      competitor: 'RegusNG',
      strength: 'Market Share (25%)',
      weakness: 'Limited Digital Tools',
      opportunity: 'Target their enterprise clients with better tech solutions',
      icon: <Eye className="h-4 w-4" />
    },
    {
      competitor: 'Zone24x7',
      strength: 'Physical Locations',
      weakness: 'Poor Customer Support',
      opportunity: 'Emphasize superior customer service in marketing',
      icon: <Shield className="h-4 w-4" />
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Eye className="h-5 w-5 mr-2" />
          Competitive Intelligence
        </CardTitle>
        <CardDescription>
          Market position analysis and competitive benchmarking
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Competitive Radar Chart */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Competitive Comparison Matrix</h4>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={competitorData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="WorkCentral"
                dataKey="workcentral"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.3}
              />
              <Radar
                name="Competitor 1"
                dataKey="competitor1"
                stroke="#ef4444"
                fill="#ef4444"
                fillOpacity={0.1}
              />
              <Radar
                name="Competitor 2"
                dataKey="competitor2"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.1}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Market Position */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <Award className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-lg font-bold">#2</div>
            <div className="text-xs text-muted-foreground">Market Position</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <TrendingUp className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <div className="text-lg font-bold">15.2%</div>
            <div className="text-xs text-muted-foreground">Market Share</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Eye className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-lg font-bold">+2.3%</div>
            <div className="text-xs text-muted-foreground">Share Growth</div>
          </div>
        </div>

        {/* Competitive Insights */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Strategic Competitive Insights</h4>
          {competitorInsights.map((insight, index) => (
            <div key={index} className="p-3 border rounded-lg bg-gradient-to-r from-gray-50 to-blue-50">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium flex items-center">
                  {insight.icon}
                  <span className="ml-2">{insight.competitor}</span>
                </h5>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="font-medium text-green-700">Strength:</span>
                  <p className="text-green-600">{insight.strength}</p>
                </div>
                <div>
                  <span className="font-medium text-red-700">Weakness:</span>
                  <p className="text-red-600">{insight.weakness}</p>
                </div>
                <div>
                  <span className="font-medium text-blue-700">Opportunity:</span>
                  <p className="text-blue-600">{insight.opportunity}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default CompetitorAnalysis;
