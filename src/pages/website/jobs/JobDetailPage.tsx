import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft,
  MapPin, 
  Clock, 
  Building2, 
  Globe,
  Calendar,
  Briefcase,
  GraduationCap,
  DollarSign,
  CheckCircle,
  Share2,
  Bookmark
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { formatSalary } from '@/hooks/jobs/usePublicJobs';
import { format } from 'date-fns';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface JobDetail {
  id: string;
  title: string;
  company: string;
  location: string;
  employment_type: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  skills_required: string[];
  is_remote: boolean;
  department?: string;
  experience_level?: string;
  job_description: string;
  requirements?: string;
  responsibilities?: string;
  benefits?: string;
  education_requirements?: string;
  deadline?: string;
  published_at?: string;
  created_at: string;
}

const mapEmploymentType = (type: string): string => {
  const map: Record<string, string> = {
    'full_time': 'FULL_TIME', 'full-time': 'FULL_TIME', 'fulltime': 'FULL_TIME',
    'part_time': 'PART_TIME', 'part-time': 'PART_TIME', 'parttime': 'PART_TIME',
    'contract': 'CONTRACTOR', 'contractor': 'CONTRACTOR',
    'temporary': 'TEMPORARY', 'temp': 'TEMPORARY',
    'intern': 'INTERN', 'internship': 'INTERN',
    'volunteer': 'VOLUNTEER',
  };
  return map[type?.toLowerCase()] || 'FULL_TIME';
};

const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadJob = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        const { data, error: fetchError } = await supabase
          .from('recruitment_job_postings')
          .select('*')
          .eq('id', id)
          .eq('status', 'published')
          .single();

        if (fetchError) throw fetchError;

        setJob({
          id: data.id,
          title: data.title || data.job_title,
          company: data.company || 'WorkCentral',
          location: data.location,
          employment_type: data.employment_type,
          salary_min: data.salary_min,
          salary_max: data.salary_max,
          currency: data.currency || 'NGN',
          skills_required: data.skills_required || [],
          is_remote: data.is_remote || false,
          department: data.department,
          experience_level: data.experience_level,
          job_description: data.job_description,
          requirements: data.requirements,
          responsibilities: data.responsibilities,
          benefits: data.benefits,
          education_requirements: data.education_requirements,
          deadline: data.deadline,
          published_at: data.published_at,
          created_at: data.created_at!
        });
      } catch (err: any) {
        console.error('Error loading job:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadJob();
  }, [id]);

  const buildJobPostingSchema = (job: JobDetail) => {
    const schema: Record<string, any> = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "title": job.title,
      "description": job.job_description,
      "datePosted": job.published_at || job.created_at,
      "employmentType": mapEmploymentType(job.employment_type),
      "hiringOrganization": {
        "@type": "Organization",
        "name": job.company,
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
      "url": `${SITE_URL}/learn/jobs/${job.id}`,
      "directApply": true
    };

    if (job.is_remote) {
      schema.jobLocationType = "TELECOMMUTE";
    }

    if (job.deadline) {
      schema.validThrough = new Date(job.deadline).toISOString();
    }

    if (job.salary_min || job.salary_max) {
      schema.baseSalary = {
        "@type": "MonetaryAmount",
        "currency": job.currency || "NGN",
        "value": {
          "@type": "QuantitativeValue",
          "unitText": "MONTH",
          ...(job.salary_min && job.salary_max
            ? { minValue: job.salary_min, maxValue: job.salary_max }
            : job.salary_min
              ? { value: job.salary_min }
              : { value: job.salary_max }
          )
        }
      };
    }

    if (job.experience_level) {
      schema.experienceRequirements = job.experience_level;
    }

    if (job.education_requirements) {
      schema.educationRequirements = job.education_requirements;
    }

    if (job.skills_required?.length > 0) {
      schema.skills = job.skills_required.join(', ');
    }

    return schema;
  };

  const pageUrl = `${SITE_URL}/learn/jobs/${id}`;
  const ogDescription = job
    ? `Apply for ${job.title} at ${job.company}. ${job.location}. ${job.employment_type.replace('_', ' ')}.`
    : 'Job opportunity on Recraft Jobs Portal';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-64" />
              <Skeleton className="h-48" />
            </div>
            <Skeleton className="h-80" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-background py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <Briefcase className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Job Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This job posting may have been removed or is no longer available.
          </p>
          <Link to="/learn/jobs">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{job.title} at {job.company} | Recraft Jobs</title>
        <meta name="description" content={ogDescription} />
        <link rel="canonical" href={pageUrl} />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${job.title} at ${job.company}`} />
        <meta property="og:description" content={ogDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={ORGANIZATION_INFO.logo} />
        <meta property="og:site_name" content="Recraft Jobs" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${job.title} at ${job.company}`} />
        <meta name="twitter:description" content={ogDescription} />
        <meta name="twitter:image" content={ORGANIZATION_INFO.logo} />

        {/* JobPosting Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(buildJobPostingSchema(job))}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/5 to-secondary/5 py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            <Link to="/learn/jobs" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Link>

            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-3xl font-bold">{job.title}</h1>
                  {job.is_remote && (
                    <Badge variant="outline">
                      <Globe className="mr-1 h-3 w-3" />
                      Remote
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-muted-foreground flex-wrap">
                  <div className="flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    <span>{job.company}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span className="capitalize">{job.employment_type.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: job.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                  }
                }}>
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Bookmark className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto max-w-4xl py-8 px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>About the Role</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    {job.job_description.split('\n').map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {job.responsibilities && (
                <Card>
                  <CardHeader>
                    <CardTitle>Responsibilities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {job.responsibilities.split('\n').filter(Boolean).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{item.replace(/^[-•]\s*/, '')}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {job.requirements && (
                <Card>
                  <CardHeader>
                    <CardTitle>Requirements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {job.requirements.split('\n').filter(Boolean).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span>{item.replace(/^[-•]\s*/, '')}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {job.benefits && (
                <Card>
                  <CardHeader>
                    <CardTitle>Benefits</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {job.benefits.split('\n').filter(Boolean).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{item.replace(/^[-•]\s*/, '')}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="sticky top-4">
                <CardContent className="p-6 space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">
                      {formatSalary(job.salary_min, job.salary_max, job.currency)}
                    </div>
                    {(job.salary_min || job.salary_max) && (
                      <p className="text-sm text-muted-foreground">per month</p>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm">
                    {job.department && (
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span>{job.department}</span>
                      </div>
                    )}
                    {job.experience_level && (
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        <span className="capitalize">{job.experience_level.replace('_', ' ')}</span>
                      </div>
                    )}
                    {job.deadline && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Apply by {format(new Date(job.deadline), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                    {job.published_at && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>Posted {format(new Date(job.published_at), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <Link to={`/learn/jobs/${job.id}/apply`}>
                    <Button className="w-full" size="lg">
                      Apply Now
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full">
                    <Bookmark className="mr-2 h-4 w-4" />
                    Save Job
                  </Button>
                </CardContent>
              </Card>

              {job.skills_required && job.skills_required.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Required Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {job.skills_required.map((skill, idx) => (
                        <Badge key={idx} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default JobDetailPage;
