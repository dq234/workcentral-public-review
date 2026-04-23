import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

interface AIInsightsPanelProps {
  insights: {
    summary: string;
    strengths: string[];
    concerns: string[];
    recommendation: string;
  };
  matchScore: {
    overall: number;
    breakdown: {
      skills: number;
      experience: number;
      education: number;
      location: number;
      culture: number;
      compensation: number;
    };
  };
  riskFactors: string[];
  marketAnalysis: {
    demand_level: string;
    salary_benchmark: number;
    competition_score: number;
    hiring_timeline: string;
  } | null;
  predictedOutcome: {
    likelihood: string;
    confidence: number;
  } | null;
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({
  insights,
  matchScore,
  riskFactors,
  marketAnalysis,
  predictedOutcome,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getLikelihoodBadge = (likelihood: string) => {
    const variants = {
      high: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-orange-100 text-orange-800',
      very_low: 'bg-red-100 text-red-800',
    };
    return variants[likelihood as keyof typeof variants] || variants.low;
  };

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <Card>
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <Brain className="w-5 h-5 text-primary mr-2" />
          <CardTitle className="text-lg">AI Match Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-4">
            <div className={`text-4xl font-bold ${getScoreColor(matchScore.overall)}`}>
              {matchScore.overall}%
            </div>
            <p className="text-muted-foreground">Overall Match Score</p>
          </div>
          <p className="text-sm text-muted-foreground">{insights.summary}</p>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Score Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(matchScore.breakdown).map(([category, score]) => (
            <div key={category} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="capitalize font-medium">{category.replace('_', ' ')}</span>
                <span className={getScoreColor(score)}>{score}%</span>
              </div>
              <Progress value={score} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Strengths & Concerns */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
            <CardTitle className="text-base">Key Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {insights.strengths.map((strength, index) => (
                <Badge key={index} variant="outline" className="text-green-700 border-green-200">
                  {strength}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 mr-2" />
            <CardTitle className="text-base">Concerns & Risks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[...insights.concerns, ...riskFactors].map((concern, index) => (
                <Badge key={index} variant="outline" className="text-yellow-700 border-yellow-200">
                  {concern}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Analysis */}
      {marketAnalysis && (
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <TrendingUp className="w-4 h-4 text-blue-600 mr-2" />
            <CardTitle className="text-base">Market Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Market Demand:</span>
                <Badge className="ml-2 capitalize" variant="secondary">
                  {marketAnalysis.demand_level}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Competition Score:</span>
                <span className="ml-2 font-bold">{marketAnalysis.competition_score}%</span>
              </div>
              <div>
                <span className="font-medium">Salary Benchmark:</span>
                <span className="ml-2">${marketAnalysis.salary_benchmark.toLocaleString()}</span>
              </div>
              <div>
                <span className="font-medium">Hiring Timeline:</span>
                <span className="ml-2">{marketAnalysis.hiring_timeline}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Predicted Outcome */}
      {predictedOutcome && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hiring Prediction</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Badge className={getLikelihoodBadge(predictedOutcome.likelihood)}>
                  {predictedOutcome.likelihood.replace('_', ' ').toUpperCase()} Success Likelihood
                </Badge>
                <p className="text-sm text-muted-foreground mt-1">
                  Confidence: {Math.round(predictedOutcome.confidence * 100)}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{insights.recommendation}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIInsightsPanel;