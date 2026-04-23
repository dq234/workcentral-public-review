
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Star, TrendingUp, Users, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  skills: string[];
  experience_years?: number;
  status: string;
  matchScore?: number;
  matchReasons?: string[];
}

interface CandidateMatchingProps {
  jobId: string;
  jobTitle: string;
  requiredSkills: string[];
}

const CandidateMatching = ({ jobId, jobTitle, requiredSkills }: CandidateMatchingProps) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .eq('status', 'active')
        .limit(20);

      if (error) throw error;

      setCandidates(data || []);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast.error('Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const analyzeMatches = async () => {
    if (candidates.length === 0) {
      toast.error('No candidates available for matching');
      return;
    }

    setAnalyzing(true);
    try {
      // Simulate AI matching analysis
      await new Promise(resolve => setTimeout(resolve, 2000));

      const analyzedCandidates = candidates.map(candidate => {
        // Simple matching algorithm - in real implementation, this would use AI
        const skillMatches = candidate.skills?.filter(skill => 
          requiredSkills.some(required => 
            skill.toLowerCase().includes(required.toLowerCase()) ||
            required.toLowerCase().includes(skill.toLowerCase())
          )
        ) || [];

        const skillScore = (skillMatches.length / Math.max(requiredSkills.length, 1)) * 100;
        const experienceScore = Math.min((candidate.experience_years || 0) * 10, 100);
        const matchScore = Math.round((skillScore * 0.7 + experienceScore * 0.3));

        const matchReasons = [];
        if (skillMatches.length > 0) {
          matchReasons.push(`Matches ${skillMatches.length} required skills: ${skillMatches.join(', ')}`);
        }
        if (candidate.experience_years && candidate.experience_years >= 2) {
          matchReasons.push(`${candidate.experience_years} years of experience`);
        }
        if (skillScore > 50) {
          matchReasons.push('Strong technical skill alignment');
        }

        return {
          ...candidate,
          matchScore,
          matchReasons
        };
      });

      // Sort by match score
      const sortedCandidates = analyzedCandidates.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
      setCandidates(sortedCandidates);
      
      toast.success('Candidate matching analysis completed');
    } catch (error) {
      toast.error('Failed to analyze candidate matches');
    } finally {
      setAnalyzing(false);
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMatchScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading candidates...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            AI Candidate Matching for {jobTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">
                Required Skills: {requiredSkills.join(', ')}
              </p>
              <p className="text-sm text-gray-600">
                {candidates.length} candidates available
              </p>
            </div>
            <Button 
              onClick={analyzeMatches}
              disabled={analyzing || candidates.length === 0}
              className="flex items-center gap-2"
            >
              {analyzing ? (
                <>
                  <TrendingUp className="h-4 w-4 animate-pulse" />
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4" />
                  Analyze Matches
                </>
              )}
            </Button>
          </div>

          {analyzing && (
            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-2">Analyzing candidate profiles...</p>
              <Progress value={75} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {candidates.length > 0 && (
        <div className="space-y-4">
          {candidates.map((candidate) => (
            <Card key={candidate.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {candidate.first_name[0]}{candidate.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">
                          {candidate.first_name} {candidate.last_name}
                        </h3>
                        {candidate.matchScore !== undefined && (
                          <Badge 
                            variant="secondary" 
                            className={`${getMatchScoreBg(candidate.matchScore)} ${getMatchScoreColor(candidate.matchScore)}`}
                          >
                            {candidate.matchScore}% match
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {candidate.email}
                        </span>
                        {candidate.experience_years && (
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {candidate.experience_years} years experience
                          </span>
                        )}
                      </div>

                      {candidate.skills && candidate.skills.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-1">
                            {candidate.skills.map((skill) => (
                              <Badge 
                                key={skill} 
                                variant={requiredSkills.some(req => 
                                  skill.toLowerCase().includes(req.toLowerCase()) ||
                                  req.toLowerCase().includes(skill.toLowerCase())
                                ) ? "default" : "outline"}
                                className="text-xs"
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {candidate.matchReasons && candidate.matchReasons.length > 0 && (
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <h4 className="font-medium text-sm text-blue-900 mb-1 flex items-center gap-1">
                            <Star className="h-4 w-4" />
                            Match Highlights
                          </h4>
                          <ul className="text-sm text-blue-800 space-y-1">
                            {candidate.matchReasons.map((reason, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-blue-600 mt-1">•</span>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      View Profile
                    </Button>
                    <Button size="sm">
                      Contact
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {candidates.length === 0 && !loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Candidates Found</h3>
            <p className="text-gray-600">
              There are no candidates in the database yet. Add some candidates to start using the matching feature.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CandidateMatching;
