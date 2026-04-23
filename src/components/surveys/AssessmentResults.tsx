import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, AlertTriangle, Info, Calendar, ExternalLink } from 'lucide-react';
import { AssessmentResults as AssessmentResultsType } from '@/hooks/useAssessments';

interface AssessmentResultsProps {
  results: AssessmentResultsType;
  surveyType: string;
  onDownloadReport?: () => void;
  onStartNew?: () => void;
}

const AssessmentResults: React.FC<AssessmentResultsProps> = ({ 
  results, 
  surveyType, 
  onDownloadReport, 
  onStartNew 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getSurveyTitle = (type: string) => {
    const titles: Record<string, string> = {
      'training_needs': 'Training Needs Analysis',
      'business_analytics': 'Business Analytics Assessment',
      'operations_assessment': 'Operations Assessment',
      'social_media_audit': 'Social Media Audit',
      'business_formation': 'Business Formation Assessment',
      'recruitment': 'Recruitment Assessment'
    };
    return titles[type] || 'Assessment Results';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl">{getSurveyTitle(surveyType)} Complete!</CardTitle>
          <CardDescription className="text-lg">
            Your personalized assessment results and recommendations are ready
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Overall Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-4xl font-bold ${getScoreColor(results.score)}`}>
                {results.score}/100
              </div>
              <div className="text-lg text-muted-foreground">
                {getScoreLabel(results.score)}
              </div>
            </div>
            <div className="w-32">
              <Progress value={results.score} className="h-3" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {Object.entries(results.insights).map(([key, value]) => (
              <div key={key} className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                <div className="text-sm text-muted-foreground mt-1">{String(value)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Key Recommendations
          </CardTitle>
          <CardDescription>
            Prioritized actions to improve your results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {results.recommendations.map((rec, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium">{rec.title}</h4>
                    <Badge variant={getPriorityColor(rec.priority)}>
                      {rec.priority} priority
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                  <Badge variant="outline" className="text-xs">
                    {rec.category}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Action Items
          </CardTitle>
          <CardDescription>
            Specific tasks to implement your recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {results.actionItems.map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary mt-0.5">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{item.task}</div>
                  <div className="text-sm text-muted-foreground mt-1">{item.description}</div>
                  <div className="flex items-center gap-4 mt-2">
                    <Badge variant="outline" className="text-xs">
                      {item.timeframe}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            {onDownloadReport && (
              <Button variant="outline" onClick={onDownloadReport} className="flex-1">
                <ExternalLink className="h-4 w-4 mr-2" />
                Download Detailed Report
              </Button>
            )}
            {onStartNew && (
              <Button onClick={onStartNew} className="flex-1">
                Take Another Assessment
              </Button>
            )}
            <Button variant="secondary" className="flex-1">
              Share Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssessmentResults;