
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Brain, Zap, Target } from 'lucide-react';

const PredictiveAnalytics: React.FC = () => {
  const forecastData = [
    { month: 'Jul', actual: 67000, predicted: 68000, confidence: 95 },
    { month: 'Aug', actual: null, predicted: 73000, confidence: 92 },
    { month: 'Sep', actual: null, predicted: 78000, confidence: 88 },
    { month: 'Oct', actual: null, predicted: 82000, confidence: 85 },
    { month: 'Nov', actual: null, predicted: 87000, confidence: 82 },
    { month: 'Dec', actual: null, predicted: 94000, confidence: 78 }
  ];

  const predictions = [
    {
      title: 'Revenue Forecast',
      value: '$94K',
      period: 'Dec 2024',
      confidence: 78,
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      title: 'User Growth',
      value: '+450',
      period: 'Next Quarter',
      confidence: 85,
      icon: <Target className="h-4 w-4" />
    },
    {
      title: 'Churn Risk',
      value: '3.2%',
      period: 'This Month',
      confidence: 91,
      icon: <Zap className="h-4 w-4" />
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="h-5 w-5 mr-2" />
          Predictive Analytics
        </CardTitle>
        <CardDescription>
          AI-powered forecasting and trend predictions for strategic planning
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Revenue Forecast Chart */}
        <div>
          <h4 className="text-sm font-semibold mb-3">6-Month Revenue Forecast</h4>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="actual" 
                stroke="#3b82f6" 
                fill="#3b82f6" 
                fillOpacity={0.3}
                name="Actual"
              />
              <Area 
                type="monotone" 
                dataKey="predicted" 
                stroke="#10b981" 
                fill="#10b981" 
                fillOpacity={0.2}
                strokeDasharray="5 5"
                name="Predicted"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Prediction Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {predictions.map((prediction, index) => (
            <div key={index} className="p-4 border rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between mb-2">
                <div className="text-blue-600">{prediction.icon}</div>
                <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {prediction.confidence}% confidence
                </div>
              </div>
              <div className="text-lg font-bold">{prediction.value}</div>
              <div className="text-xs text-muted-foreground">{prediction.title}</div>
              <div className="text-xs text-blue-600 mt-1">{prediction.period}</div>
            </div>
          ))}
        </div>

        {/* AI Insights */}
        <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border">
          <h4 className="font-semibold text-purple-900 mb-2">AI Strategic Recommendations</h4>
          <ul className="space-y-2 text-sm text-purple-800">
            <li>• Increase virtual office marketing budget by 20% to capture predicted demand surge</li>
            <li>• Prepare for 15% staff expansion in Q4 based on workload projections</li>
            <li>• Consider introducing premium tier pricing - model shows 67% acceptance rate</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default PredictiveAnalytics;
