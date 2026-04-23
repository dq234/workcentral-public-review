import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Search,
  Building2,
  ExternalLink,
  Globe,
  Users,
  CheckCircle,
  Heart,
  TrendingUp,
  ArrowLeft
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  job_type: string;
  department: string;
  salary_range?: string;
  created_at: string;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  website?: string;
  description?: string;
  industry?: string;
}

const OrganizationCareersPage = () => {
  const { organizationSlug } = useParams();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: organization, isLoading: orgLoading } = useQuery({
    queryKey: ['organization', organizationSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('slug', organizationSlug)
        .single();

      if (error) throw error;
      return data as Organization;
    },
    enabled: !!organizationSlug,
  });

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['organization-jobs', organization?.id],
    queryFn: async () => {
      if (!organization?.id) return [];
      
      const { data, error } = await supabase
        .from('v_job_postings')
        .select('*')
        .eq('tenant_id', organization.id)
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      return (data || []).map(job => ({
        id: job.id,
        title: job.title,
        description: job.description || '',
        location: job.location || '',
        job_type: job.employment_type || job.job_type || 'full-time',
        department: job.department || '',
        salary_range: job.salary_min && job.salary_max ? `${job.salary_min} - ${job.salary_max}` : undefined,
        created_at: job.created_at
      })) as JobPosting[];
    },
    enabled: !!organization?.id,
  });

  const filteredJobs = jobs?.filter(job =>
    searchTerm === '' ||
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const uniqueDepartments = [...new Set(jobs?.map(j => j.department).filter(Boolean) || [])];
  const uniqueLocations = [...new Set(jobs?.map(j => j.location).filter(Boolean) || [])];

  const pageUrl = `${SITE_URL}/careers/${organizationSlug}`;

  if (orgLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Organization Not Found</h2>
          <p className="text-muted-foreground mb-4">The organization you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/careers">Browse All Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": organization.name,
    "url": organization.website || pageUrl,
    "description": organization.description,
    ...(organization.logo_url && { "logo": organization.logo_url }),
    "jobPosting": filteredJobs.slice(0, 10).map(job => ({
      "@type": "JobPosting",
      "title": job.title,
      "description": job.description,
      "datePosted": job.created_at,
      "employmentType": job.job_type?.toUpperCase().replace('-', '_') || 'FULL_TIME',
      "hiringOrganization": {
        "@type": "Organization",
        "name": organization.name
      },
      "jobLocation": {
        "@type": "Place",
        "address": { "@type": "PostalAddress", "addressLocality": job.location, "addressCountry": "NG" }
      },
      "url": `${SITE_URL}/careers/${organizationSlug}/jobs/${job.id}`
    }))
  };

  return (
    <>
      <Helmet>
        <title>{organization.name} Careers — Open Positions | WorkCentral</title>
        <meta name="description" content={`Explore ${filteredJobs.length} open positions at ${organization.name}. ${organization.description || 'Find your next career opportunity.'}`} />
        <link rel="canonical" href={pageUrl} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${organization.name} Careers`} />
        <meta property="og:description" content={`Explore open positions at ${organization.name}`} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={organization.logo_url || ORGANIZATION_INFO.logo} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${organization.name} Careers`} />
        <meta name="twitter:description" content={`Explore open positions at ${organization.name}`} />

        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Organization Header */}
        <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-b">
          <div className="container mx-auto px-4 py-12">
            <Button variant="ghost" asChild className="mb-6 text-muted-foreground">
              <Link to="/careers">
                <ArrowLeft className="mr-2 h-4 w-4" />
                All Companies
              </Link>
            </Button>

            <div className="flex items-start gap-6 mb-8">
              {organization.logo_url ? (
                <img 
                  src={organization.logo_url} 
                  alt={organization.name} 
                  className="h-20 w-20 rounded-lg object-cover shadow-sm" 
                />
              ) : (
                <div className="h-20 w-20 rounded-lg bg-primary flex items-center justify-center shadow-sm">
                  <Building2 className="h-10 w-10 text-primary-foreground" />
                </div>
              )}
              
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{organization.name}</h1>
                <div className="flex items-center gap-3 mb-3">
                  {organization.industry && (
                    <Badge variant="secondary">{organization.industry}</Badge>
                  )}
                  <span className="text-sm text-muted-foreground">{jobs?.length || 0} open positions</span>
                </div>
                {organization.description && (
                  <p className="text-lg text-muted-foreground max-w-3xl">{organization.description}</p>
                )}
                
                <div className="flex gap-3 mt-4">
                  {organization.website && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={organization.website} target="_blank" rel="noopener noreferrer">
                        <Globe className="h-4 w-4 mr-2" />
                        Website
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Work Here */}
        <section className="py-10 border-b border-border/50">
          <div className="container mx-auto px-4">
            <h2 className="text-lg font-semibold mb-6">Why Work at {organization.name}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm mb-1">Growth Opportunities</h3>
                  <p className="text-xs text-muted-foreground">Career development paths and continuous learning</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Heart className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm mb-1">Great Culture</h3>
                  <p className="text-xs text-muted-foreground">Collaborative team environment with shared values</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm mb-1">Competitive Benefits</h3>
                  <p className="text-xs text-muted-foreground">Comprehensive packages designed for your wellbeing</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Search + Filter Bar */}
        <section className="py-6 border-b border-border/50 bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search jobs by title, department, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {uniqueDepartments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {uniqueDepartments.slice(0, 5).map(dept => (
                    <Badge
                      key={dept}
                      variant={searchTerm === dept ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSearchTerm(searchTerm === dept ? '' : dept)}
                    >
                      {dept}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Jobs Listing */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            {jobsLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="mt-4 text-muted-foreground">Loading jobs...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-16">
                <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {jobs?.length === 0 ? 'No Open Positions' : 'No Jobs Match Your Search'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {jobs?.length === 0 
                    ? 'Check back later for new opportunities' 
                    : 'Try adjusting your search criteria'
                  }
                </p>
                {searchTerm && (
                  <Button variant="outline" onClick={() => setSearchTerm('')}>Clear Search</Button>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">
                    Open Positions ({filteredJobs.length})
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredJobs.map((job) => (
                    <Card key={job.id} className="hover:shadow-lg hover:border-primary/30 transition-all group">
                      <CardHeader>
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">{job.title}</CardTitle>
                        {job.department && (
                          <Badge variant="outline" className="w-fit text-xs">{job.department}</Badge>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <p className="text-muted-foreground text-sm line-clamp-3">
                            {job.description}
                          </p>
                          
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {job.location}
                            </div>
                            <div className="flex items-center gap-2">
                              <Briefcase className="h-4 w-4" />
                              {job.job_type}
                            </div>
                            {job.salary_range && (
                              <div className="flex items-center gap-2 text-green-600 font-medium">
                                <DollarSign className="h-4 w-4" />
                                {job.salary_range}
                              </div>
                            )}
                          </div>

                          <div className="pt-3">
                            <Button asChild className="w-full">
                              <Link to={`/careers/${organizationSlug}/jobs/${job.id}`}>
                                View Details & Apply
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default OrganizationCareersPage;
