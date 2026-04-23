import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Brain,
  Sparkles,
  TrendingUp,
  Users,
  RefreshCw,
  ChevronRight,
  Star,
  AlertTriangle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { useAICandidateMatching, AIMatchResult } from '@/hooks/recruitment/useAICandidateMatching';
import { cn } from '@/lib/utils';

const AIMatchingDashboard: React.FC = () => {
  const {
    jobs,
    isLoadingJobs,
    fetchJobs,
    selectedJob,
    matchResults,
    isMatching,
    runAIMatching
  } = useAICandidateMatching();

  const [selectedJobId, setSelectedJobId] = useState<string>('');

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleRunMatching = () => {
    if (selectedJobId) {
      runAIMatching(selectedJobId);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const highMatches = matchResults.filter(r => r.matchScore >= 80);
  const mediumMatches = matchResults.filter(r => r.matchScore >= 60 && r.matchScore < 80);
  const lowMatches = matchResults.filter(r => r.matchScore < 60);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-7 w-7 text-primary" />
            AI Candidate Matching
          </h2>
          <p className="text-muted-foreground mt-1">
            AI-powered candidate ranking based on job requirements
          </p>
        </div>
      </div>

      {/* Job Selection */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">Select Job Posting</label>
              <Select
                value={selectedJobId}
                onValueChange={setSelectedJobId}
                disabled={isLoadingJobs}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a job to match candidates" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map(job => (
                    <SelectItem key={job.id} value={job.id}>
                      <div className="flex items-center gap-2">
                        <span>{job.title}</span>
                        {job.department && (
                          <Badge variant="outline" className="text-xs">
                            {job.department}
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleRunMatching}
              disabled={!selectedJobId || isMatching}
              className="min-w-[150px]"
            >
              {isMatching ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Run AI Matching
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      {matchResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{matchResults.length}</p>
                  <p className="text-sm text-muted-foreground">Candidates Analyzed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{highMatches.length}</p>
                  <p className="text-sm text-muted-foreground">Strong Matches (80%+)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{mediumMatches.length}</p>
                  <p className="text-sm text-muted-foreground">Good Matches (60-79%)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-muted text-muted-foreground">
                  <Star className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {matchResults.length > 0 
                      ? Math.round(matchResults.reduce((sum, r) => sum + r.matchScore, 0) / matchResults.length)
                      : 0}%
                  </p>
                  <p className="text-sm text-muted-foreground">Average Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results */}
      {isMatching ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
            <h3 className="font-semibold mb-2">Analyzing Candidates</h3>
            <p className="text-muted-foreground text-sm">
              AI is evaluating skills, experience, and fit...
            </p>
          </CardContent>
        </Card>
      ) : matchResults.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Ready to Match</h3>
            <p className="text-muted-foreground text-sm">
              Select a job posting and click "Run AI Matching" to analyze candidates
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {selectedJob && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="font-medium">Matching for: {selectedJob.title}</span>
                  {selectedJob.department && (
                    <Badge variant="outline">{selectedJob.department}</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {matchResults.map((result, index) => (
            <MatchResultCard
              key={result.candidateId}
              result={result}
              rank={index + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface MatchResultCardProps {
  result: AIMatchResult;
  rank: number;
}

const MatchResultCard: React.FC<MatchResultCardProps> = ({ result, rank }) => {
  const [expanded, setExpanded] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card className="overflow-hidden">
      <div
        className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
            #{rank}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-semibold truncate">{result.candidateName}</h4>
            <p className="text-sm text-muted-foreground truncate">
              {result.insights.recommendation}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className={cn("text-2xl font-bold", getScoreColor(result.matchScore))}>
                {result.matchScore}%
              </div>
              <div className="text-xs text-muted-foreground">Match Score</div>
            </div>
            <ChevronRight className={cn(
              "h-5 w-5 text-muted-foreground transition-transform",
              expanded && "rotate-90"
            )} />
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t px-4 py-4 space-y-4">
          {/* Score Breakdown */}
          <div className="grid grid-cols-5 gap-4">
            {Object.entries(result.breakdown).map(([key, value]) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize">{key}</span>
                  <span className="font-medium">{value}%</span>
                </div>
                <Progress value={value} className="h-1.5" />
              </div>
            ))}
          </div>

          {/* Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h5 className="font-medium text-sm flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Strengths
              </h5>
              <ul className="text-sm space-y-1">
                {result.insights.strengths.length > 0 ? (
                  result.insights.strengths.map((s, i) => (
                    <li key={i} className="text-muted-foreground">• {s}</li>
                  ))
                ) : (
                  <li className="text-muted-foreground italic">No specific strengths identified</li>
                )}
              </ul>
            </div>

            <div className="space-y-2">
              <h5 className="font-medium text-sm flex items-center gap-1">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                Concerns
              </h5>
              <ul className="text-sm space-y-1">
                {result.insights.concerns.length > 0 ? (
                  result.insights.concerns.map((c, i) => (
                    <li key={i} className="text-muted-foreground">• {c}</li>
                  ))
                ) : (
                  <li className="text-muted-foreground italic">No concerns identified</li>
                )}
              </ul>
            </div>
          </div>

          {/* Summary */}
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm">{result.insights.summary}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button size="sm">View Profile</Button>
            <Button size="sm" variant="outline">Schedule Interview</Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default AIMatchingDashboard;
