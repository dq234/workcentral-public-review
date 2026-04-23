import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, AlertTriangle, Target, Brain, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Prediction {
  id: string;
  title: string;
  description: string;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  impact: 'high' | 'medium' | 'low';
  category: string;
  value: number;
  unit: string;
  timeframe: string;
}

const initialPredictions: Prediction[] = [];

const initialChartData: { month: string; actual: number | null; predicted: number }[] = [];

interface PredictiveAnalyticsProps {
  department?: string;
  className?: string;
}

const PredictiveAnalytics: React.FC<PredictiveAnalyticsProps> = ({ 
  department,
  className 
}) => {
  const [predictions] = useState<Prediction[]>(initialPredictions);
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);

  const filteredPredictions = department 
    ? predictions.filter(p => p.category === department)
    : predictions;

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Target className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-100 text-red-700 hover:bg-red-100';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      default:
        return 'bg-green-100 text-green-700 hover:bg-green-100';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600';
    if (confidence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          Predictive Analytics
        </CardTitle>
        <CardDescription>
          AI-powered predictions for resource planning and decision making
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Predictions Grid */}
        <div className="grid gap-4">
          {filteredPredictions.map((prediction) => (
            <div 
              key={prediction.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all hover-scale ${
                selectedPrediction === prediction.id ? 'ring-2 ring-primary bg-primary/5' : ''
              }`}
              onClick={() => setSelectedPrediction(
                selectedPrediction === prediction.id ? null : prediction.id
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{prediction.title}</h4>
                    {getTrendIcon(prediction.trend)}
                    <Badge variant="outline" className="text-xs">
                      {prediction.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{prediction.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {prediction.trend === 'up' ? '+' : prediction.trend === 'down' ? '-' : ''}
                    {prediction.value}{prediction.unit}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {prediction.timeframe}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                  <div className="flex items-center gap-2">
                    <Progress value={prediction.confidence} className="h-2 flex-1" />
                    <span className={`text-sm font-medium ${getConfidenceColor(prediction.confidence)}`}>
                      {prediction.confidence}%
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Impact</div>
                  <Badge className={getImpactColor(prediction.impact)}>
                    {prediction.impact === 'high' && <AlertTriangle className="h-3 w-3 mr-1" />}
                    {prediction.impact.charAt(0).toUpperCase() + prediction.impact.slice(1)}
                  </Badge>
                </div>
              </div>

              {/* Expanded Details */}
              {selectedPrediction === prediction.id && (
                <div className="mt-4 pt-4 border-t animate-fade-in">
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={initialChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="actual" 
                          stroke="#8884d8" 
                          strokeWidth={2}
                          dot={{ fill: '#8884d8' }}
                          name="Actual"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="predicted" 
                          stroke="#82ca9d" 
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={{ fill: '#82ca9d' }}
                          name="Predicted"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredPredictions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No predictive analytics available for this department.</p>
            <p className="text-sm mt-1">Predictions will appear as more data becomes available.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PredictiveAnalytics;