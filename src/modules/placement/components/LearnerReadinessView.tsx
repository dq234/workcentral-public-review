import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Target, 
  TrendingUp, 
  BookOpen, 
  Award,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface LearnerReadinessViewProps {
  userId: string;
}

const LearnerReadinessView: React.FC<LearnerReadinessViewProps> = ({ userId }) => {
  // Get readiness score
  const { data: readinessData, isLoading: loadingReadiness } = useQuery({
    queryKey: ['learner-readiness', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recraft_job_readiness_scores')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  // Get candidate features
  const { data: features, isLoading: loadingFeatures } = useQuery({
    queryKey: ['learner-features', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recraft_candidate_features')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  // Get match summaries (limited view)
  const { data: matchSummaries } = useQuery({
    queryKey: ['learner-match-summaries', userId],
    queryFn: async () => {
      // First get candidate link
      const { data: link } = await supabase
        .from('recraft_candidate_links')
        .select('candidate_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (!link?.candidate_id) return [];

      const { data, error } = await supabase
        .from('recraft_match_results')
        .select(`
          id,
          match_score,
          reasons,
          jobs:job_id (
            id,
            title,
            company_name
          )
        `)
        .eq('candidate_id', link.candidate_id)
        .order('match_score', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  if (loadingReadiness || loadingFeatures) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading your readiness data...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const score = readinessData?.score || 0;
  const breakdown = (readinessData?.breakdown || {}) as Record<string, number>;
  const featureData = (features?.features || {}) as Record<string, any>;

  const getScoreColor = () => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = () => {
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    if (score >= 30) return 'Developing';
    return 'Getting Started';
  };

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Your Job Readiness Score
          </CardTitle>
          <CardDescription>
            A transparent measure of your employability based on your learning journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-6">
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor()}`}>
                {score}
              </div>
              <div className="text-lg text-muted-foreground mt-1">out of 100</div>
              <Badge className="mt-3" variant={score >= 70 ? 'default' : 'secondary'}>
                {getScoreLabel()}
              </Badge>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Score Breakdown */}
          <div className="space-y-4">
            <h4 className="font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Score Breakdown
            </h4>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    Course Completion (40%)
                  </span>
                  <span>{breakdown.course_completion || 0}%</span>
                </div>
                <Progress value={breakdown.course_completion || 0} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-1">
                    <Award className="h-3 w-3" />
                    Assessment Average (30%)
                  </span>
                  <span>{breakdown.assessment_average || 0}%</span>
                </div>
                <Progress value={breakdown.assessment_average || 0} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Attendance (10%)</span>
                  <span>{breakdown.attendance || 0}%</span>
                </div>
                <Progress value={breakdown.attendance || 0} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Projects (10%)</span>
                  <span>{breakdown.projects_submitted || 0}%</span>
                </div>
                <Progress value={breakdown.projects_submitted || 0} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Professional Behavior (10%)</span>
                  <span>{breakdown.professional_behavior || 0}%</span>
                </div>
                <Progress value={breakdown.professional_behavior || 0} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {featureData.course_completions || 0}
            </div>
            <div className="text-xs text-muted-foreground">Courses Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {featureData.certifications_count || 0}
            </div>
            <div className="text-xs text-muted-foreground">Certificates</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {featureData.assessment_avg || 0}%
            </div>
            <div className="text-xs text-muted-foreground">Avg Assessment</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {featureData.completion_rate || 0}%
            </div>
            <div className="text-xs text-muted-foreground">Completion Rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Matched Roles (Summary Only) */}
      {matchSummaries && matchSummaries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Roles You Qualify For
            </CardTitle>
            <CardDescription>
              Based on your profile and readiness score
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {matchSummaries.map((match: any) => (
                <div 
                  key={match.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <div className="font-medium">{match.jobs?.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {match.jobs?.company_name}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={match.match_score >= 70 ? 'default' : 'secondary'}>
                      {match.match_score}% Match
                    </Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Improvement Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-500" />
            How to Improve Your Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {(featureData.course_completions || 0) < 3 && (
              <li className="flex items-start gap-2 text-sm">
                <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span>Complete more courses to demonstrate commitment and skills</span>
              </li>
            )}
            {(featureData.assessment_avg || 0) < 70 && (
              <li className="flex items-start gap-2 text-sm">
                <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span>Retake assessments to improve your average score</span>
              </li>
            )}
            {(featureData.certifications_count || 0) === 0 && (
              <li className="flex items-start gap-2 text-sm">
                <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span>Earn certificates by completing full courses</span>
              </li>
            )}
            <li className="flex items-start gap-2 text-sm">
              <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
              <span>Stay active on the platform regularly</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default LearnerReadinessView;
