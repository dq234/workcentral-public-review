import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AIMatchResult {
  candidateId: string;
  candidateName: string;
  matchScore: number;
  breakdown: {
    skills: number;
    experience: number;
    education: number;
    location: number;
    culture: number;
  };
  insights: {
    summary: string;
    strengths: string[];
    concerns: string[];
    recommendation: string;
  };
  predictedOutcome: {
    likelihood: string;
    confidence: number;
  };
}

export interface JobForMatching {
  id: string;
  title: string;
  department: string | null;
  requirements: string | null;
  location: string;
  status: string;
}

export function useAICandidateMatching() {
  const [isMatching, setIsMatching] = useState(false);
  const [matchResults, setMatchResults] = useState<AIMatchResult[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobForMatching | null>(null);
  const [jobs, setJobs] = useState<JobForMatching[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  const fetchJobs = useCallback(async () => {
    try {
      setIsLoadingJobs(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) return;

      const { data, error } = await supabase
        .from('recruitment_job_postings')
        .select('id, title, department, requirements, location, status')
        .eq('workspace_id', profile.workspace_id)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setIsLoadingJobs(false);
    }
  }, []);

  const runAIMatching = async (jobId: string) => {
    setIsMatching(true);
    setMatchResults([]);

    try {
      // Get job details
      const job = jobs.find(j => j.id === jobId);
      if (!job) throw new Error('Job not found');
      setSelectedJob(job);

      // Get candidates
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      const { data: candidates, error: candError } = await supabase
        .from('recruitment_candidates')
        .select('id, first_name, last_name, email, skills, experience_years, current_position, education')
        .eq('workspace_id', profile?.workspace_id)
        .in('status', ['new', 'screening', 'interview'])
        .limit(50);

      if (candError) throw candError;

      if (!candidates || candidates.length === 0) {
        toast.info('No active candidates to match');
        setIsMatching(false);
        return;
      }

      // Call the AI matching edge function using Lovable AI
      const { data, error } = await supabase.functions.invoke('ai-recruitment-matcher', {
        body: {
          job: {
            title: job.title,
            requirements: job.requirements,
            location: job.location,
            department: job.department
          },
          candidates: candidates.map(c => ({
            id: c.id,
            name: `${c.first_name} ${c.last_name}`,
            skills: c.skills || [],
            experience_years: c.experience_years || 0,
            current_position: c.current_position,
            education: c.education
          }))
        }
      });

      if (error) throw error;

      // Process and set results
      const results: AIMatchResult[] = (data?.matches || []).map((match: any) => ({
        candidateId: match.candidateId,
        candidateName: match.candidateName,
        matchScore: match.matchScore,
        breakdown: match.breakdown || {
          skills: 70,
          experience: 75,
          education: 80,
          location: 90,
          culture: 70
        },
        insights: {
          summary: match.summary || 'AI analysis complete',
          strengths: match.strengths || [],
          concerns: match.concerns || [],
          recommendation: match.recommendation || 'Review candidate'
        },
        predictedOutcome: {
          likelihood: match.matchScore >= 80 ? 'high' : match.matchScore >= 60 ? 'medium' : 'low',
          confidence: match.matchScore / 100
        }
      }));

      setMatchResults(results.sort((a, b) => b.matchScore - a.matchScore));
      toast.success(`Matched ${results.length} candidates`);
    } catch (error: any) {
      console.error('AI matching error:', error);
      
      // Fallback to local matching if edge function fails
      await runLocalMatching(jobId);
    } finally {
      setIsMatching(false);
    }
  };

  const runLocalMatching = async (jobId: string) => {
    try {
      const job = jobs.find(j => j.id === jobId);
      if (!job) return;

      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      const { data: candidates } = await supabase
        .from('recruitment_candidates')
        .select('*')
        .eq('workspace_id', profile?.workspace_id)
        .in('status', ['new', 'screening', 'interview'])
        .limit(50);

      if (!candidates) return;

      const jobSkills = (job.requirements || '')
        .toLowerCase()
        .split(/[,;.\n]/)
        .map(s => s.trim())
        .filter(Boolean);

      const results: AIMatchResult[] = candidates.map(candidate => {
        const candidateSkills = (candidate.skills || []).map((s: string) => s.toLowerCase());
        
        // Calculate skill match
        const skillMatches = jobSkills.filter(skill => 
          candidateSkills.some(cs => cs.includes(skill) || skill.includes(cs))
        );
        const skillScore = jobSkills.length > 0 
          ? (skillMatches.length / jobSkills.length) * 100 
          : 70;

        // Experience score
        const expScore = Math.min((candidate.experience_years || 0) * 15, 100);

        // Location score
        const locScore = candidate.location?.toLowerCase().includes(job.location.toLowerCase()) ? 100 : 60;

        const overallScore = Math.round(
          skillScore * 0.4 +
          expScore * 0.3 +
          locScore * 0.15 +
          75 * 0.15 // culture/education baseline
        );

        return {
          candidateId: candidate.id,
          candidateName: `${candidate.first_name} ${candidate.last_name}`,
          matchScore: overallScore,
          breakdown: {
            skills: Math.round(skillScore),
            experience: Math.round(expScore),
            education: 75,
            location: locScore,
            culture: 70
          },
          insights: {
            summary: `${overallScore}% match based on skills and experience analysis`,
            strengths: skillMatches.length > 0 ? [`Matching skills: ${skillMatches.slice(0, 3).join(', ')}`] : [],
            concerns: skillScore < 50 ? ['Limited skill overlap with requirements'] : [],
            recommendation: overallScore >= 70 ? 'Strong candidate - proceed to interview' : 'Review profile for fit'
          },
          predictedOutcome: {
            likelihood: overallScore >= 80 ? 'high' : overallScore >= 60 ? 'medium' : 'low',
            confidence: overallScore / 100
          }
        };
      });

      setMatchResults(results.sort((a, b) => b.matchScore - a.matchScore));
      toast.success(`Matched ${results.length} candidates (local analysis)`);
    } catch (error) {
      console.error('Local matching error:', error);
      toast.error('Failed to run matching');
    }
  };

  return {
    jobs,
    isLoadingJobs,
    fetchJobs,
    selectedJob,
    setSelectedJob,
    matchResults,
    isMatching,
    runAIMatching
  };
}
