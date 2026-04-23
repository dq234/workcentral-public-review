import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sparkles, 
  TrendingUp, 
  Users, 
  Star, 
  AlertTriangle, 
  CheckCircle, 
  X,
  Eye,
  MessageSquare,
  Calendar
} from 'lucide-react';
import { useAICandidateMatching } from '@/hooks/useAICandidateMatching';
import { formatDistanceToNow } from 'date-fns';

interface AICandidateRecommendationsProps {
  clientProjectId: string;
  onCandidateSelect?: (candidateId: string) => void;
}

export const AICandidateRecommendations: React.FC<AICandidateRecommendationsProps> = ({
  clientProjectId,
  onCandidateSelect
}) => {
  const [selectedTab, setSelectedTab] = useState('all');
  
  const {
    recommendations,
    isGenerating,
    isLoading,
    generateRecommendations,
    loadRecommendations,
    updateRecommendationStatus,
    getRecommendationsSummary
  } = useAICandidateMatching();

  useEffect(() => {
    if (clientProjectId) {
      loadRecommendations(clientProjectId);
    }
  }, [clientProjectId, loadRecommendations]);

  const summary = getRecommendationsSummary(recommendations);

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'perfect_match': return <Star className="h-4 w-4 text-yellow-500" />;
      case 'good_fit': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'potential': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'alternative': return <Users className="h-4 w-4 text-purple-500" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const getRecommendationColor = (type: string) => {
    switch (type) {
      case 'perfect_match': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'good_fit': return 'bg-green-100 text-green-800 border-green-200';
      case 'potential': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'alternative': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredRecommendations = recommendations.filter(rec => {
    switch (selectedTab) {
      case 'perfect': return rec.recommendation_type === 'perfect_match';
      case 'good': return rec.recommendation_type === 'good_fit';
      case 'potential': return rec.recommendation_type === 'potential';
      case 'shortlisted': return rec.status === 'shortlisted';
      default: return true;
    }
  });

  const handleGenerateRecommendations = async () => {
    await generateRecommendations(clientProjectId);
  };

  const handleStatusUpdate = async (recommendationId: string, status: any) => {
    await updateRecommendationStatus(recommendationId, status);
  };

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">AI-Powered Recommendations</h2>
            <p className="text-muted-foreground">Smart candidate matching using advanced AI analysis</p>
          </div>
        </div>
        
        <Button 
          onClick={handleGenerateRecommendations}
          disabled={isGenerating}
          className="bg-primary hover:bg-primary/90"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent mr-2" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate AI Matches
            </>
          )}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Matches</p>
                <p className="text-2xl font-bold text-foreground">{summary.total}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Perfect Matches</p>
                <p className="text-2xl font-bold text-yellow-600">{summary.perfect_matches}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Match Score</p>
                <p className="text-2xl font-bold text-green-600">{summary.average_score}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Shortlisted</p>
                <p className="text-2xl font-bold text-blue-600">{summary.shortlisted}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations List */}
      <Card>
        <CardHeader>
          <CardTitle>Candidate Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All ({summary.total})</TabsTrigger>
              <TabsTrigger value="perfect">Perfect ({summary.perfect_matches})</TabsTrigger>
              <TabsTrigger value="good">Good Fit ({summary.good_fits})</TabsTrigger>
              <TabsTrigger value="potential">Potential ({summary.potential})</TabsTrigger>
              <TabsTrigger value="shortlisted">Shortlisted ({summary.shortlisted})</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="mt-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
                </div>
              ) : filteredRecommendations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No recommendations yet</h3>
                  <p className="text-sm">Click "Generate AI Matches" to analyze candidates</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {filteredRecommendations.map((recommendation) => (
                      <Card key={recommendation.id} className="border hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarFallback>
                                {((recommendation as any).candidates?.first_name?.[0] || 'U') + 
                                 ((recommendation as any).candidates?.last_name?.[0] || 'C')}
                              </AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1 space-y-3">
                              {/* Header */}
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-foreground">
                                      {(recommendation as any).candidates?.first_name} {(recommendation as any).candidates?.last_name}
                                    </h3>
                                    {getRecommendationIcon(recommendation.recommendation_type)}
                                  </div>
                                  <p className="text-sm text-muted-foreground">
                                    {(recommendation as any).candidates?.current_role || 'Professional'}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {(recommendation as any).candidates?.experience_years} years experience
                                  </p>
                                </div>
                                
                                <div className="text-right">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-2xl font-bold text-primary">
                                      {Math.round(recommendation.match_score)}%
                                    </span>
                                    <Badge className={getRecommendationColor(recommendation.recommendation_type)}>
                                      {recommendation.recommendation_type.replace('_', ' ')}
                                    </Badge>
                                  </div>
                                  <Progress 
                                    value={recommendation.match_score} 
                                    className="w-20 h-2"
                                  />
                                </div>
                              </div>

                              {/* AI Reasoning */}
                              <div className="bg-muted/50 rounded-lg p-3">
                                <p className="text-sm text-foreground">{recommendation.ai_reasoning}</p>
                              </div>

                              {/* Strengths and Concerns */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h4 className="text-sm font-medium text-green-700 mb-2 flex items-center gap-1">
                                    <CheckCircle className="h-3 w-3" />
                                    Key Strengths
                                  </h4>
                                  <div className="space-y-1">
                                    {recommendation.key_strengths.map((strength, index) => (
                                      <Badge key={index} variant="secondary" className="text-xs">
                                        {strength}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                
                                {recommendation.potential_concerns.length > 0 && (
                                  <div>
                                    <h4 className="text-sm font-medium text-orange-700 mb-2 flex items-center gap-1">
                                      <AlertTriangle className="h-3 w-3" />
                                      Considerations
                                    </h4>
                                    <div className="space-y-1">
                                      {recommendation.potential_concerns.map((concern, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                          {concern}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Market Insights */}
                              {recommendation.market_insights && Object.keys(recommendation.market_insights).length > 0 && (
                                <div className="bg-blue-50 rounded-lg p-3">
                                  <h4 className="text-sm font-medium text-blue-800 mb-2">Market Insights</h4>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                                    {recommendation.market_insights.salary_expectation && (
                                      <div>
                                        <span className="font-medium">Salary:</span>
                                        <span className="ml-1">{recommendation.market_insights.salary_expectation}</span>
                                      </div>
                                    )}
                                    {recommendation.market_insights.availability && (
                                      <div>
                                        <span className="font-medium">Availability:</span>
                                        <span className="ml-1">{recommendation.market_insights.availability}</span>
                                      </div>
                                    )}
                                    {recommendation.market_insights.competition_level && (
                                      <div>
                                        <span className="font-medium">Competition:</span>
                                        <Badge 
                                          variant={recommendation.market_insights.competition_level === 'high' ? 'destructive' : 'secondary'}
                                          className="ml-1 text-xs"
                                        >
                                          {recommendation.market_insights.competition_level}
                                        </Badge>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Actions */}
                              <div className="flex items-center justify-between pt-2 border-t">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>Status:</span>
                                  <Badge variant={recommendation.status === 'shortlisted' ? 'default' : 'secondary'}>
                                    {recommendation.status}
                                  </Badge>
                                  <span>•</span>
                                  <span>{formatDistanceToNow(new Date(recommendation.created_at), { addSuffix: true })}</span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {recommendation.status === 'pending' && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleStatusUpdate(recommendation.id, 'viewed')}
                                      >
                                        <Eye className="h-3 w-3 mr-1" />
                                        View
                                      </Button>
                                      <Button
                                        size="sm"
                                        onClick={() => handleStatusUpdate(recommendation.id, 'shortlisted')}
                                      >
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Shortlist
                                      </Button>
                                    </>
                                  )}
                                  
                                  {recommendation.status === 'shortlisted' && (
                                    <>
                                      <Button size="sm" variant="outline">
                                        <MessageSquare className="h-3 w-3 mr-1" />
                                        Contact
                                      </Button>
                                      <Button size="sm" variant="outline">
                                        <Calendar className="h-3 w-3 mr-1" />
                                        Interview
                                      </Button>
                                    </>
                                  )}
                                  
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleStatusUpdate(recommendation.id, 'rejected')}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};