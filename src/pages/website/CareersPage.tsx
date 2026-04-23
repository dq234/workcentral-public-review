import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Briefcase, Building2, ExternalLink, TrendingUp, Users, Award, Globe, ArrowRight, CheckCircle } from 'lucide-react';
import JobAlertSignup from '@/components/jobs/JobAlertSignup';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SITE_URL, ORGANIZATION_INFO } from '@/config/urls';

interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  website?: string;
  description?: string;
  industry?: string;
}

interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  job_type: string;
  department: string;
  salary_range?: string;
  organization?: Organization;
}

const CareersPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const { data: organizationsWithJobs, isLoading } = useQuery({
    queryKey: ['organizations-with-jobs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('v_job_postings')
        .select(`
          id,
          title,
          description,
          location,
          job_type,
          department,
          salary_range,
          organizations!inner(
            id,
            name,
            slug,
            logo_url,
            website,
            description,
            industry
          )
        `)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching jobs:', error);
        return [];
      }

      const orgMap = new Map();
      data?.forEach((job: any) => {
        const org = job.organizations;
        if (!orgMap.has(org.id)) {
          orgMap.set(org.id, { ...org, jobs: [] });
        }
        orgMap.get(org.id).jobs.push({
          id: job.id, title: job.title, description: job.description,
          location: job.location, job_type: job.job_type, department: job.department,
          salary_range: job.salary_range
        });
      });

      return Array.from(orgMap.values());
    },
  });

  const totalJobs = organizationsWithJobs?.reduce((sum: number, org: any) => sum + org.jobs.length, 0) || 0;
  const totalOrgs = organizationsWithJobs?.length || 0;
  const allLocations = [...new Set(organizationsWithJobs?.flatMap((org: any) => org.jobs.map((j: any) => j.location).filter(Boolean)) || [])];

  const filteredOrganizations = organizationsWithJobs?.filter((org: any) => {
    const matchesSearch = searchTerm === '' || 
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.jobs.some((job: any) => 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.department?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    
    const matchesLocation = locationFilter === '' ||
      org.jobs.some((job: any) => 
        job.location?.toLowerCase().includes(locationFilter.toLowerCase())
      );

    return matchesSearch && matchesLocation;
  }) || [];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Careers — WorkCentral",
    "description": "Find your dream job with top employers on WorkCentral Careers. Browse open positions across Nigeria.",
    "url": `${SITE_URL}/careers`,
    "publisher": {
      "@type": "Organization",
      "name": ORGANIZATION_INFO.name,
      "url": ORGANIZATION_INFO.url,
      "logo": ORGANIZATION_INFO.logo
    }
  };

  return (
    <>
      <Helmet>
        <title>Careers — Find Jobs with Top Employers | WorkCentral</title>
        <meta name="description" content="Discover career opportunities with leading companies across Nigeria. Browse open positions, apply directly, and grow your career with WorkCentral." />
        <link rel="canonical" href={`${SITE_URL}/careers`} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Careers — Find Jobs with Top Employers | WorkCentral" />
        <meta property="og:description" content="Discover career opportunities with leading companies across Nigeria." />
        <meta property="og:url" content={`${SITE_URL}/careers`} />
        <meta property="og:image" content={ORGANIZATION_INFO.logo} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Careers — WorkCentral" />
        <meta name="twitter:description" content="Discover career opportunities with leading companies across Nigeria." />

        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/5 py-20 px-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.06),transparent_60%)]" />
          <div className="container mx-auto max-w-4xl relative z-10">
            <div className="text-center mb-10">
              <Badge variant="outline" className="mb-4 text-sm">
                <Briefcase className="mr-2 h-4 w-4" />
                WorkCentral Careers
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
                Find Your Dream Job
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Discover opportunities with top employers across Nigeria. Apply directly and grow your career.
              </p>
            </div>

            {/* Search */}
            <Card className="shadow-lg border-border/50">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search jobs, companies, or roles..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Location (e.g. Lagos, Abuja)"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                  <Button size="lg" className="h-12 px-8">
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-10">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{totalJobs}</div>
                <div className="text-sm text-muted-foreground">Open Positions</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{totalOrgs}</div>
                <div className="text-sm text-muted-foreground">Companies Hiring</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">{allLocations.length}</div>
                <div className="text-sm text-muted-foreground">Locations</div>
              </div>
            </div>
          </div>
        </section>

        {/* Why WorkCentral Careers */}
        <section className="py-12 border-b border-border/50">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Verified Employers</h3>
                  <p className="text-sm text-muted-foreground">Every company is vetted for legitimacy and workplace quality</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Direct Applications</h3>
                  <p className="text-sm text-muted-foreground">Apply directly to hiring managers — no middlemen</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Nationwide Reach</h3>
                  <p className="text-sm text-muted-foreground">Opportunities across Lagos, Abuja, and major Nigerian cities</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Organizations and Jobs */}
        <section className="py-12 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">
                {searchTerm || locationFilter ? 'Search Results' : 'Companies Hiring'}
              </h2>
              {filteredOrganizations.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {filteredOrganizations.length} {filteredOrganizations.length === 1 ? 'company' : 'companies'} found
                </p>
              )}
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="mt-4 text-muted-foreground">Loading opportunities...</p>
              </div>
            ) : filteredOrganizations.length === 0 ? (
              <div className="text-center py-16">
                <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Jobs Found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your search criteria or check back later</p>
                <Button variant="outline" onClick={() => { setSearchTerm(''); setLocationFilter(''); }}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="space-y-8">
                {filteredOrganizations.map((org: any) => (
                  <Card key={org.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardHeader className="bg-muted/30 border-b">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {org.logo_url ? (
                            <img src={org.logo_url} alt={org.name} className="h-12 w-12 rounded-lg object-cover" />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center">
                              <Building2 className="h-6 w-6 text-primary-foreground" />
                            </div>
                          )}
                          <div>
                            <CardTitle className="text-xl">{org.name}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              {org.industry && (
                                <Badge variant="secondary" className="text-xs">{org.industry}</Badge>
                              )}
                              <span className="text-sm text-muted-foreground">{org.jobs.length} open {org.jobs.length === 1 ? 'position' : 'positions'}</span>
                            </div>
                            {org.description && (
                              <p className="text-muted-foreground mt-2 max-w-2xl text-sm line-clamp-2">{org.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {org.website && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={org.website} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                          <Button asChild>
                            <Link to={`/careers/${org.slug}`}>
                              View All <ArrowRight className="ml-1 h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {org.jobs.slice(0, 6).map((job: any) => (
                          <Link
                            key={job.id}
                            to={`/careers/${org.slug}/jobs/${job.id}`}
                            className="block p-4 border rounded-lg hover:shadow-md hover:border-primary/30 transition-all group"
                          >
                            <h4 className="font-semibold mb-2 group-hover:text-primary transition-colors">{job.title}</h4>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              {job.department && (
                                <div className="flex items-center gap-1">
                                  <Briefcase className="h-3 w-3" />
                                  {job.department}
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {job.location || 'Remote'}
                              </div>
                              {job.salary_range && (
                                <div className="text-green-600 font-medium">
                                  {job.salary_range}
                                </div>
                              )}
                            </div>
                            <Badge variant="outline" className="mt-2 text-xs">
                              {job.job_type || 'Full-time'}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                      {org.jobs.length > 6 && (
                        <div className="mt-4 text-center">
                          <Button variant="outline" asChild>
                            <Link to={`/careers/${org.slug}`}>
                              View {org.jobs.length - 6} more jobs <ArrowRight className="ml-1 h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA for Employers */}
        <section className="py-16 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
          <div className="container mx-auto px-4 text-center max-w-3xl">
            <Award className="h-12 w-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-3xl font-bold mb-4">Looking to Hire?</h2>
            <p className="text-lg mb-8 opacity-90">
              Post your jobs on WorkCentral Careers and reach thousands of qualified candidates across Nigeria.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/learn/hire">Post a Job</Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 hover:bg-primary-foreground/10" asChild>
                <Link to="/services/recruitment">Learn More</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default CareersPage;
