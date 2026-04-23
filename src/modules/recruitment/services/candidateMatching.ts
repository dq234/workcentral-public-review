
import { supabase } from '@/integrations/supabase/client';
import type { EnhancedCandidate, JobPosting, ParsedResumeData } from '../types/enhanced';

export interface CandidateMatchResult {
  candidate: EnhancedCandidate;
  matchScore: number;
  matchingFactors: {
    skills: number;
    experience: number;
    education: number;
    location: number;
  };
  recommendations: string[];
}

export class CandidateMatchingService {
  async matchCandidatesForJob(jobId: string): Promise<CandidateMatchResult[]> {
    try {
      // Use canonical 'jobs' table (or v_job_postings view for compatibility)
      const { data: job, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (jobError || !job) {
        throw new Error('Job not found');
      }

      // Get all candidates
      const { data: candidates, error: candidatesError } = await supabase
        .from('candidates')
        .select('*');

      if (candidatesError) {
        throw new Error('Failed to fetch candidates');
      }

      // Normalize job data for matching
      const normalizedJob: JobPosting = {
        id: job.id,
        title: job.title,
        description: job.description_md || '',
        requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : (job.requirements || ''),
        responsibilities: '',
        department: job.department || '',
        location: job.location || '',
        salary_range: job.salary_min && job.salary_max ? `${job.salary_min} - ${job.salary_max}` : '',
        job_type: job.employment_type || 'full-time',
        status: job.status || 'draft',
        organization_id: job.tenant_id,
        workspace_id: job.tenant_id,
        experience_level: '',
        employment_type: job.employment_type || 'full-time',
        created_at: job.created_at,
        updated_at: job.updated_at
      };

      // Calculate match scores for each candidate
      const matchResults: CandidateMatchResult[] = [];

      for (const candidate of candidates || []) {
        const enhancedCandidate: EnhancedCandidate = {
          ...candidate,
          parsed_resume_data: this.parseJsonField(candidate.parsed_resume_data, {} as ParsedResumeData),
          stage_history: this.parseJsonField(candidate.stage_history, [])
        };

        const matchResult = await this.calculateMatchScore(enhancedCandidate, normalizedJob);
        matchResults.push(matchResult);
      }

      // Sort by match score (highest first)
      return matchResults.sort((a, b) => b.matchScore - a.matchScore);
    } catch (error) {
      console.error('Error matching candidates:', error);
      throw error;
    }
  }

  private async calculateMatchScore(candidate: EnhancedCandidate, job: JobPosting): Promise<CandidateMatchResult> {
    const matchingFactors = {
      skills: this.calculateSkillsMatch(candidate, job),
      experience: this.calculateExperienceMatch(candidate, job),
      education: this.calculateEducationMatch(candidate, job),
      location: this.calculateLocationMatch(candidate, job)
    };

    // Weighted average (you can adjust weights as needed)
    const weights = { skills: 0.4, experience: 0.3, education: 0.2, location: 0.1 };
    const matchScore = 
      matchingFactors.skills * weights.skills +
      matchingFactors.experience * weights.experience +
      matchingFactors.education * weights.education +
      matchingFactors.location * weights.location;

    const recommendations = this.generateRecommendations(candidate, job, matchingFactors);

    return {
      candidate,
      matchScore: Math.round(matchScore * 100) / 100,
      matchingFactors,
      recommendations
    };
  }

  private calculateSkillsMatch(candidate: EnhancedCandidate, job: JobPosting): number {
    const candidateSkills = candidate.skills || [];
    const jobRequirements = this.extractSkillsFromText(job.requirements || '');
    
    if (candidateSkills.length === 0 || jobRequirements.length === 0) {
      return 0;
    }

    const matchingSkills = candidateSkills.filter(skill => 
      jobRequirements.some(req => 
        req.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(req.toLowerCase())
      )
    );

    return matchingSkills.length / jobRequirements.length;
  }

  private calculateExperienceMatch(candidate: EnhancedCandidate, job: JobPosting): number {
    const candidateYears = candidate.experience_years || 0;
    const jobExperienceReq = this.extractExperienceRequirement(job.requirements || '');
    
    if (jobExperienceReq === 0) return 1; // No specific requirement
    
    if (candidateYears >= jobExperienceReq) {
      return 1;
    } else {
      return candidateYears / jobExperienceReq;
    }
  }

  private calculateEducationMatch(candidate: EnhancedCandidate, job: JobPosting): number {
    const candidateEducation = candidate.education?.toLowerCase() || '';
    const jobEducationReq = job.requirements?.toLowerCase() || '';
    
    const educationKeywords = ['degree', 'bachelor', 'master', 'phd', 'diploma', 'certificate'];
    const hasEducationReq = educationKeywords.some(keyword => jobEducationReq.includes(keyword));
    
    if (!hasEducationReq) return 1; // No specific education requirement
    
    return educationKeywords.some(keyword => candidateEducation.includes(keyword)) ? 1 : 0.5;
  }

  private calculateLocationMatch(candidate: EnhancedCandidate, job: JobPosting): number {
    // For now, return 1 (assuming location matching is not critical)
    // This can be enhanced with actual location comparison logic
    return 1;
  }

  private extractSkillsFromText(text: string): string[] {
    const commonSkills = [
      'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
      'HTML', 'CSS', 'Angular', 'Vue', 'PHP', 'C++', 'C#', 'Ruby', 'Go',
      'Docker', 'Kubernetes', 'AWS', 'Azure', 'MongoDB', 'PostgreSQL',
      'Git', 'Agile', 'Scrum', 'REST', 'GraphQL'
    ];

    return commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
  }

  private extractExperienceRequirement(text: string): number {
    const experienceMatch = text.match(/(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i);
    return experienceMatch ? parseInt(experienceMatch[1]) : 0;
  }

  private generateRecommendations(
    candidate: EnhancedCandidate, 
    job: JobPosting, 
    factors: { skills: number; experience: number; education: number; location: number }
  ): string[] {
    const recommendations: string[] = [];

    if (factors.skills < 0.7) {
      recommendations.push('Consider skills assessment or training in required technologies');
    }

    if (factors.experience < 0.8) {
      recommendations.push('May need additional mentoring due to experience gap');
    }

    if (factors.education < 1) {
      recommendations.push('Verify educational background meets job requirements');
    }

    if (factors.skills > 0.8 && factors.experience > 0.8) {
      recommendations.push('Strong candidate - prioritize for interview');
    }

    return recommendations;
  }

  private parseJsonField<T>(json: any, fallback: T): T {
    if (!json) return fallback;
    if (typeof json === 'string') {
      try {
        return JSON.parse(json) as T;
      } catch {
        return fallback;
      }
    }
    return json as T;
  }

  async updateCandidateMatchingScore(candidateId: string, jobId: string, score: number): Promise<void> {
    try {
      const { error } = await supabase
        .from('candidates')
        .update({ matching_score: score })
        .eq('id', candidateId);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error updating candidate matching score:', error);
      throw error;
    }
  }
}
