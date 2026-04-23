import { supabase } from '@/integrations/supabase/client';

export interface Job {
  id: string;
  title: string;
  department?: string;
  location?: string;
  employment_type?: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  description_md?: string;
  requirements?: string[];
  benefits?: string[];
  is_public: boolean;
  status: string;
  tenant_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  source?: string;
  resume_url?: string;
  parsed_profile?: any;
  notes?: string;
  tenant_id?: string;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string;
  match_score?: number;
  application_data?: any;
  tenant_id?: string;
  created_at: string;
  job?: Job;
  candidate?: Candidate;
}

// Options for application submission
export interface SubmitApplicationOptions {
  primaryCourseId?: string; // For LMS learner tracking
}

class RecruitmentService {
  // Public job board functions - queries canonical 'jobs' table
  async getPublicJobs(filters?: { 
    location?: string; 
    department?: string; 
    type?: string;
    search?: string;
  }) {
    let query = supabase
      .from('jobs')
      .select('*')
      .eq('is_public', true)
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (filters?.location) {
      query = query.ilike('location', `%${filters.location}%`);
    }
    if (filters?.department) {
      query = query.eq('department', filters.department);
    }
    if (filters?.type) {
      query = query.eq('employment_type', filters.type);
    }
    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description_md.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Job[];
  }

  async getPublicJob(id: string) {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('id', id)
      .eq('is_public', true)
      .eq('status', 'open')
      .single();

    if (error) throw error;
    return data as Job;
  }

  // Application submission - uses canonical tables with proper tenant assignment
  async submitApplication(
    jobId: string, 
    candidateData: {
      full_name: string;
      email: string;
      phone?: string;
      cover_letter?: string;
      resume_file?: File;
    },
    options?: SubmitApplicationOptions
  ) {
    // CRITICAL: Fetch job first to get the tenant_id
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .select('id, tenant_id')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      throw new Error('Job not found or has been removed');
    }

    // Parse full_name into first_name and last_name (canonical schema uses separate fields)
    const nameParts = candidateData.full_name.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Create or find candidate
    let candidate;
    const { data: existingCandidate } = await supabase
      .from('candidates')
      .select('*')
      .eq('email', candidateData.email)
      .maybeSingle();

    if (existingCandidate) {
      candidate = existingCandidate;
      // Update with new info - use canonical first_name/last_name fields
      const { data: updated, error: updateError } = await supabase
        .from('candidates')
        .update({
          first_name: firstName,
          last_name: lastName,
          phone: candidateData.phone,
        })
        .eq('id', existingCandidate.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      candidate = updated;
    } else {
      // Get current user if logged in, for user_id assignment
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData?.user?.id;
      
      // Create new candidate with tenant_id from job
      // Note: user_id is required by schema, use job creator as fallback for public apply
      const { data: jobCreator } = await supabase
        .from('jobs')
        .select('created_by')
        .eq('id', jobId)
        .single();
      
      const { data: newCandidate, error: candidateError } = await supabase
        .from('candidates')
        .insert([{
          first_name: firstName,
          last_name: lastName,
          email: candidateData.email,
          phone: candidateData.phone,
          source: 'recraft_public_apply',
          status: 'new',
          // Use job's tenant_id for proper organization assignment
          tenant_id: job.tenant_id,
          // user_id is required - use logged-in user or job creator as fallback
          user_id: userId || jobCreator?.created_by || job.tenant_id
        }])
        .select()
        .single();

      if (candidateError) throw candidateError;
      candidate = newCandidate;
    }

    // Upload resume if provided
    let resumeUrl = null;
    if (candidateData.resume_file) {
      const fileName = `${candidate.id}/${Date.now()}_${candidateData.resume_file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('recruit')
        .upload(fileName, candidateData.resume_file);

      if (uploadError) {
        console.warn('Resume upload failed:', uploadError);
      } else {
        // Get signed URL
        const { data: urlData } = await supabase.storage
          .from('recruit')
          .createSignedUrl(fileName, 60 * 60 * 24 * 7); // 7 days

        resumeUrl = urlData?.signedUrl;

        // Update candidate with resume URL
        await supabase
          .from('candidates')
          .update({ resume_url: resumeUrl })
          .eq('id', candidate.id);
      }
    }

    // Create application with proper tenant_id from job
    const { data: application, error: appError } = await supabase
      .from('applications')
      .insert([{
        job_id: jobId,
        candidate_id: candidate.id,
        tenant_id: job.tenant_id, // CRITICAL: Use job's tenant_id
        application_data: {
          cover_letter: candidateData.cover_letter,
          applied_via: 'recraft_public_job_board'
        },
        status: 'applied'
      }])
      .select()
      .single();

    if (appError) throw appError;

    // Link LMS learner to candidate if user is logged in
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user?.id) {
        // Create recraft_candidate_links entry for placement tracking
        await supabase
          .from('recraft_candidate_links')
          .upsert({
            user_id: authData.user.id,
            candidate_id: candidate.id,
            primary_course_id: options?.primaryCourseId || null,
            source: 'recraft_lms'
          }, {
            onConflict: 'user_id,candidate_id'
          });
      }
    } catch (linkError) {
      // Non-fatal - log and continue
      console.warn('Failed to create LMS candidate link:', linkError);
    }

    // Parse resume if uploaded
    if (resumeUrl) {
      try {
        await supabase.functions.invoke('resume-parse', {
          body: { resumeUrl, candidateId: candidate.id }
        });
      } catch (parseError) {
        console.warn('Resume parsing failed:', parseError);
      }
    }

    // Log analytics
    await this.logAnalyticsEvent('application_submitted', 'application', application.id, {
      job_id: jobId,
      source: 'recraft_public_job_board',
      has_lms_link: !!options?.primaryCourseId
    });

    return { application, candidate };
  }

  // Internal ATS functions (require authentication) - use canonical 'jobs' table
  async getJobs() {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Job[];
  }

  async createJob(jobData: any) {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('jobs')
      .insert([{
        title: jobData.title,
        department: jobData.department,
        location: jobData.location,
        employment_type: jobData.employment_type,
        salary_min: jobData.salary_min,
        salary_max: jobData.salary_max,
        description_md: jobData.description_md,
        requirements: jobData.requirements,
        benefits: jobData.benefits,
        status: jobData.status || 'draft',
        is_public: jobData.is_public || false,
        created_by: user.user.id,
        tenant_id: jobData.tenant_id || user.user.user_metadata?.workspace_id
      }])
      .select()
      .single();

    if (error) throw error;
    return data as Job;
  }

  async getApplications(jobId?: string) {
    let query = supabase
      .from('applications')
      .select(`
        *,
        job:jobs(*),
        candidate:candidates(*)
      `)
      .order('created_at', { ascending: false });

    if (jobId) {
      query = query.eq('job_id', jobId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as any[];
  }

  async updateApplicationStatus(applicationId: string, status: string, stageId?: string) {
    const updateData: any = { status };
    if (stageId) {
      updateData.current_stage_id = stageId;
    }

    const { data, error } = await supabase
      .from('applications')
      .update(updateData)
      .eq('id', applicationId)
      .select()
      .single();

    if (error) throw error;

    // Log analytics
    await this.logAnalyticsEvent('stage_changed', 'application', applicationId, {
      new_status: status,
      new_stage_id: stageId
    });

    return data as Application;
  }

  async calculateMatchScore(applicationId: string) {
    try {
      const { data, error } = await supabase.functions.invoke('ai-match-score', {
        body: { applicationId }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error calculating match score:', error);
      throw error;
    }
  }

  async generateJobDescription(jobData: {
    jobTitle: string;
    department: string;
    location: string;
    employmentType: string;
    requirements: string[];
  }) {
    try {
      const { data, error } = await supabase.functions.invoke('generate-job-description', {
        body: jobData
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating job description:', error);
      throw error;
    }
  }

  async getCandidates() {
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as any[];
  }

  // Analytics
  async logAnalyticsEvent(eventType: string, entityType: string, entityId: string, metadata: any = {}) {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      // Skip analytics for now - recruitment_analytics table needs to be created
      console.log('Analytics event:', eventType, entityType, entityId, metadata);
    } catch (error) {
      console.warn('Failed to log analytics event:', error);
    }
  }

  // Get departments for filters - use canonical 'jobs' table
  async getDepartments() {
    const { data, error } = await supabase
      .from('jobs')
      .select('department')
      .not('department', 'is', null)
      .order('department');

    if (error) throw error;
    
    const uniqueDepartments = [...new Set(data.map(job => job.department))];
    return uniqueDepartments.filter(Boolean);
  }

  // Get locations for filters - use canonical 'jobs' table
  async getLocations() {
    const { data, error } = await supabase
      .from('jobs')
      .select('location')
      .not('location', 'is', null)
      .order('location');

    if (error) throw error;
    
    const uniqueLocations = [...new Set(data.map(job => job.location))];
    return uniqueLocations.filter(Boolean);
  }

  // Placement metrics for Recraft reporting
  async getPlacementMetrics() {
    const { data, error } = await supabase
      .from('recraft_placement_metrics')
      .select('*')
      .order('learners_total', { ascending: false });

    if (error) throw error;
    return data;
  }
}

export const recruitmentService = new RecruitmentService();
