import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, MapPin, DollarSign, Building, Clock } from 'lucide-react';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface JobData {
  id: string;
  title: string;
  description: string;
  requirements: string;
  location: string;
  job_type: string;
  salary_range?: string;
  department?: string;
  status: string;
  created_at: string;
  workspace_id?: string;
  user_id?: string;
  org_name?: string;
}

const mapEmploymentType = (type: string): string => {
  const map: Record<string, string> = {
    'full_time': 'FULL_TIME', 'full-time': 'FULL_TIME', 'fulltime': 'FULL_TIME',
    'part_time': 'PART_TIME', 'part-time': 'PART_TIME',
    'contract': 'CONTRACTOR', 'temporary': 'TEMPORARY',
    'intern': 'INTERN', 'internship': 'INTERN',
  };
  return map[type?.toLowerCase()] || 'FULL_TIME';
};

const JobDetailsPage: React.FC = () => {
  const { jobId, orgId } = useParams<{ jobId: string; orgId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    coverLetter: '',
    resumeFile: null as File | null
  });

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('v_job_postings')
        .select('*')
        .eq('id', jobId)
        .single();

      if (error) throw error;

      if (data) {
        setJob({
          id: data.id,
          title: data.title,
          description: data.description || '',
          requirements: Array.isArray(data.requirements) ? data.requirements.join('\n') : (data.requirements || ''),
          location: data.location || '',
          job_type: data.job_type || data.employment_type || '',
          salary_range: data.salary_range || '',
          department: data.department || '',
          status: data.status || 'draft',
          created_at: data.created_at,
          workspace_id: data.workspace_id,
          user_id: data.user_id
        });
      }
    } catch (error: any) {
      console.error('Error fetching job details:', error);
      toast({
        title: "Error",
        description: "Failed to load job details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!job || !applicationData.firstName || !applicationData.lastName || !applicationData.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      setApplying(true);

      const { data: jobData, error: jobFetchError } = await supabase
        .from('jobs')
        .select('id, tenant_id')
        .eq('id', job.id)
        .single();

      if (jobFetchError) {
        console.warn('Falling back to v_job_postings');
      }

      const tenantId = jobData?.tenant_id || job.workspace_id;
      const createdBy = jobData?.tenant_id || job.user_id;

      const { data: candidateResult, error: candidateError } = await supabase
        .from('candidates')
        .insert([{
          first_name: applicationData.firstName,
          last_name: applicationData.lastName,
          email: applicationData.email,
          phone: applicationData.phone,
          source: 'website_apply',
          status: 'new',
          tenant_id: tenantId,
          user_id: createdBy || tenantId
        }])
        .select()
        .single();

      if (candidateError) throw candidateError;

      const { error: applicationError } = await supabase
        .from('applications')
        .insert([{
          candidate_id: candidateResult.id,
          job_id: job.id,
          status: 'applied',
          tenant_id: tenantId,
          application_data: {
            cover_letter: applicationData.coverLetter,
            applied_via: 'website_job_details'
          }
        }]);

      if (applicationError) throw applicationError;

      toast({
        title: "Application Submitted",
        description: "Your job application has been submitted successfully!",
      });

      setShowApplicationForm(false);
      setApplicationData({
        firstName: '', lastName: '', email: '', phone: '', coverLetter: '', resumeFile: null
      });

    } catch (error: any) {
      console.error('Error submitting application:', error);
      toast({
        title: "Application Failed",
        description: "Failed to submit your application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setApplying(false);
    }
  };

  const pageUrl = `${SITE_URL}/careers/${orgId}/jobs/${jobId}`;
  const ogDescription = job
    ? `Apply for ${job.title}. ${job.location}. ${job.job_type}.`
    : 'Job opportunity on WorkCentral Careers';

  const buildJobPostingSchema = (job: JobData) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": job.title,
    "description": job.description,
    "datePosted": job.created_at,
    "employmentType": mapEmploymentType(job.job_type),
    "hiringOrganization": {
      "@type": "Organization",
      "name": job.org_name || "WorkCentral",
      "sameAs": ORGANIZATION_INFO.url,
      "logo": ORGANIZATION_INFO.logo
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": job.location,
        "addressCountry": "NG"
      }
    },
    "url": pageUrl,
    "directApply": true,
    ...(job.department && { "industry": job.department })
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded mb-4"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Job Not Found</h1>
            <p className="text-muted-foreground mb-8">The job you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => navigate('/careers')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Careers
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{job.title} | WorkCentral Careers</title>
        <meta name="description" content={ogDescription} />
        <link rel="canonical" href={pageUrl} />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${job.title} — WorkCentral Careers`} />
        <meta property="og:description" content={ogDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ORGANIZATION_INFO.logo} />
        <meta property="og:site_name" content="WorkCentral Careers" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${job.title} — WorkCentral Careers`} />
        <meta name="twitter:description" content={ogDescription} />
        <meta name="twitter:image" content={ORGANIZATION_INFO.logo} />

        {/* JobPosting Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(buildJobPostingSchema(job))}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-6">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/careers')}
              className="mb-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Careers
            </Button>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-3xl font-bold mb-2">
                    {job.title}
                  </CardTitle>
                  <div className="flex flex-wrap gap-4 text-muted-foreground mb-4">
                    <div className="flex items-center">
                      <MapPin className="mr-1 h-4 w-4" />
                      {job.location || 'Location not specified'}
                    </div>
                    <div className="flex items-center">
                      <Building className="mr-1 h-4 w-4" />
                      {job.job_type || 'Type not specified'}
                    </div>
                    {job.salary_range && (
                      <div className="flex items-center">
                        <DollarSign className="mr-1 h-4 w-4" />
                        {job.salary_range}
                      </div>
                    )}
                    {job.department && (
                      <div className="flex items-center">
                        <Building className="mr-1 h-4 w-4" />
                        {job.department}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary">{job.status}</Badge>
                  </div>
                </div>
                <div className="ml-6">
                  <Button 
                    onClick={() => setShowApplicationForm(true)}
                    disabled={job.status !== 'published' && job.status !== 'open'}
                    size="lg"
                  >
                    Apply Now
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-3">Job Description</h3>
                      <div className="prose max-w-none">
                        <p className="text-muted-foreground whitespace-pre-wrap">{job.description}</p>
                      </div>
                    </div>

                    {job.requirements && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3">Requirements</h3>
                        <div className="prose max-w-none">
                          <p className="text-muted-foreground whitespace-pre-wrap">{job.requirements}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Job Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Job Type</Label>
                        <p>{job.job_type || 'Not specified'}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Department</Label>
                        <p>{job.department || 'Not specified'}</p>
                      </div>
                      <Separator />
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Posted On</Label>
                        <p>{new Date(job.created_at).toLocaleDateString()}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>

          {showApplicationForm && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Apply for {job.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={applicationData.firstName}
                        onChange={(e) => setApplicationData({...applicationData, firstName: e.target.value})}
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={applicationData.lastName}
                        onChange={(e) => setApplicationData({...applicationData, lastName: e.target.value})}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={applicationData.email}
                      onChange={(e) => setApplicationData({...applicationData, email: e.target.value})}
                      placeholder="Enter your email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={applicationData.phone}
                      onChange={(e) => setApplicationData({...applicationData, phone: e.target.value})}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="coverLetter">Cover Letter</Label>
                    <Textarea
                      id="coverLetter"
                      value={applicationData.coverLetter}
                      onChange={(e) => setApplicationData({...applicationData, coverLetter: e.target.value})}
                      placeholder="Tell us why you're interested in this position..."
                      rows={5}
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <Button 
                      onClick={handleApply} 
                      disabled={applying}
                      className="flex-1"
                    >
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowApplicationForm(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};

export default JobDetailsPage;
