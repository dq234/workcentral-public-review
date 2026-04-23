import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain, 
  Sparkles, 
  RefreshCw, 
  User, 
  MapPin, 
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Download,
  Filter
} from 'lucide-react';
import { 
  useMatchResults, 
  useGenerateMatches, 
  useComputeJobProfile 
} from '../hooks/useAIPlacement';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface AIMatchPanelProps {
  tenantId: string;
  jobId: string;
  jobTitle?: string;
}

const AIMatchPanel: React.FC<AIMatchPanelProps> = ({ tenantId, jobId, jobTitle }) => {
  const [minReadiness, setMinReadiness] = useState(0);
  const [cohortFilter, setCohortFilter] = useState<string>('');
  
  const { data: matches, isLoading, refetch } = useMatchResults(tenantId, jobId);
  const generateMatches = useGenerateMatches();
  const computeJobProfile = useComputeJobProfile();

  const handleGenerateMatches = async () => {
    // First compute job profile, then generate matches
    await computeJobProfile.mutateAsync({ tenantId, jobId });
    await generateMatches.mutateAsync({ 
      tenantId, 
      jobId,
      cohortFilter: cohortFilter || undefined,
      minReadiness: minReadiness || undefined,
      limit: 50
    });
    refetch();
  };

  const isGenerating = generateMatches.isPending || computeJobProfile.isPending;

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 70) return 'default';
    if (score >= 50) return 'secondary';
    return 'destructive';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI Match Results
            </CardTitle>
            <CardDescription>
              {jobTitle ? `Candidates for: ${jobTitle}` : 'Explainable candidate-job matching'}
            </CardDescription>
          </div>
          <Button 
            onClick={handleGenerateMatches}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Matches
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              <Filter className="h-3 w-3" />
              Min Readiness Score
            </label>
            <div className="flex items-center gap-2">
              <Slider
                value={[minReadiness]}
                onValueChange={([value]) => setMinReadiness(value)}
                max={100}
                step={5}
                className="w-32"
              />
              <span className="text-sm text-muted-foreground w-8">{minReadiness}%</span>
            </div>
          </div>
        </div>

        <Separator className="mb-4" />

        {/* Results */}
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">
            Loading matches...
          </div>
        ) : !matches || matches.length === 0 ? (
          <div className="py-8 text-center">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No matches generated yet. Click "Generate Matches" to find candidates.
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {matches.map((match) => (
                <Card key={match.id} className="border">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* Candidate Info */}
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">
                            {match.candidates?.first_name} {match.candidates?.last_name}
                          </div>
                          {match.candidates?.location && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {match.candidates.location}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Score */}
                      <div className="text-right">
                        <Badge variant={getScoreBadge(match.match_score)}>
                          {match.match_score}% Match
                        </Badge>
                        <Progress 
                          value={match.match_score} 
                          className="mt-2 w-24 h-2"
                        />
                      </div>
                    </div>

                    {/* Reasons */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Strengths */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-green-600 flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Strengths
                        </div>
                        <ul className="text-sm space-y-1">
                          {match.reasons?.top_reasons?.slice(0, 3).map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-1 text-muted-foreground">
                              <ChevronRight className="h-3 w-3 mt-1 shrink-0 text-green-500" />
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Gaps */}
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-yellow-600 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          Areas for Growth
                        </div>
                        <ul className="text-sm space-y-1">
                          {match.reasons?.gaps?.slice(0, 3).map((gap, idx) => (
                            <li key={idx} className="flex items-start gap-1 text-muted-foreground">
                              <ChevronRight className="h-3 w-3 mt-1 shrink-0 text-yellow-500" />
                              {gap}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Signal Breakdown (expandable) */}
                    <details className="mt-4">
                      <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
                        View signal breakdown
                      </summary>
                      <div className="mt-2 p-3 bg-muted/50 rounded-md text-xs font-mono">
                        <pre>{JSON.stringify(match.signals?.raw_scores || {}, null, 2)}</pre>
                      </div>
                    </details>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}

        {/* Export */}
        {matches && matches.length > 0 && (
          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export Shortlist
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIMatchPanel;
