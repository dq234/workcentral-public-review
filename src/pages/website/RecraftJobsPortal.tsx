import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { 
  Search, 
  MapPin, 
  Clock, 
  Building2, 
  TrendingUp,
  Star,
  Briefcase,
  Users,
  ArrowRight,
  CheckCircle,
  Globe,
  Filter,
  X
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/config/urls';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { usePublicJobs, formatSalary } from '@/hooks/jobs/usePublicJobs';

const RecraftJobsPortal: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [remoteOnly, setRemoteOnly] = useState(false);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [debouncedLocation, setDebouncedLocation] = useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setDebouncedLocation(locationFilter);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, locationFilter]);

  const { 
    jobs, 
    isLoading, 
    totalCount,
    uniqueLocations,
    uniqueDepartments,
    uniqueCompanies
  } = usePublicJobs({
    search: debouncedSearch,
    location: debouncedLocation,
    department: departmentFilter !== 'all' ? departmentFilter : undefined,
    is_remote: remoteOnly ? true : undefined
  });

  const featuredJobs = useMemo(() => jobs.slice(0, 3), [jobs]);
  const regularJobs = useMemo(() => jobs.slice(3), [jobs]);

  const clearFilters = () => {
    setSearchQuery('');
    setLocationFilter('');
    setDepartmentFilter('all');
    setRemoteOnly(false);
  };

  const hasActiveFilters = searchQuery || locationFilter || departmentFilter !== 'all' || remoteOnly;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Recraft Jobs Portal — AI-Matched Career Opportunities",
    "description": "Find your dream job through Recraft's AI-powered job portal. Matched opportunities for skilled professionals with verified learning achievements.",
    "url": `${SITE_URL}/learn/jobs`,
    "publisher": {
      "@type": "Organization",
      "name": "WorkCentral",
      "url": SITE_URL,
      "logo": `${SITE_URL}/lovable-uploads/workcentral-logo.png`
    }
  };

  const JobCard = ({ job, featured = false }: { job: typeof jobs[0], featured?: boolean }) => (
    <Card className={`hover:shadow-lg transition-all duration-300 ${featured ? 'border-primary/20 bg-primary/5' : ''}`}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h3 className="text-xl font-semibold">{job.title}</h3>
              {featured && (
                <Badge variant="secondary" className="bg-primary text-white">
                  <Star className="mr-1 h-3 w-3" />
                  Featured
                </Badge>
              )}
              {job.is_remote && (
                <Badge variant="outline">
                  <Globe className="mr-1 h-3 w-3" />
                  Remote
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 text-muted-foreground mb-3 flex-wrap">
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
            <div className="flex items-center gap-4 mb-4">
              <span className="font-semibold text-green-600">
                {formatSalary(job.salary_min, job.salary_max, job.currency)}
              </span>
              {job.salary_min || job.salary_max ? (
                <span className="text-muted-foreground">per month</span>
              ) : null}
            </div>
            {job.skills_required && job.skills_required.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {job.skills_required.slice(0, 5).map((skill, skillIndex) => (
                  <Badge key={skillIndex} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {job.skills_required.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{job.skills_required.length - 5} more
                  </Badge>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 ml-4">
            <Link to={`/learn/jobs/${job.id}`}>
              <Button size="sm">Apply Now</Button>
            </Link>
            <Button size="sm" variant="outline">Save Job</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const JobCardSkeleton = () => (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between">
          <div className="flex-1 space-y-3">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-96" />
            <Skeleton className="h-4 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <ComprehensiveSEO
        title="Find Jobs - Recraft Jobs Portal | AI-Matched Career Opportunities Nigeria"
        description="Discover your next career opportunity through Recraft's AI-powered job portal. Get matched to jobs based on your verified skills and learning achievements. Browse tech, marketing, finance jobs in Nigeria."
        keywords={[
          "jobs nigeria",
          "recraft jobs",
          "ai job matching",
          "career opportunities nigeria",
          "tech jobs lagos",
          "remote jobs nigeria",
          "skilled jobs nigeria",
          "verified skills jobs",
          "graduate jobs nigeria",
          "professional jobs nigeria"
        ]}
        canonicalUrl={`${SITE_URL}/learn/jobs`}
        structuredData={structuredData}
      />

      <Helmet>
        <title>Find Jobs - Recraft Jobs Portal | AI-Matched Career Opportunities Nigeria</title>
        <meta name="description" content="Discover your next career opportunity through Recraft's AI-powered job portal." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header Section */}
        <section className="py-16 px-4 bg-gradient-to-br from-primary/5 to-secondary/5">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4">
                <Briefcase className="mr-2 h-4 w-4" />
                Recraft Jobs Portal
              </Badge>
              <h1 className="text-4xl font-bold mb-6">Find Your Dream Job</h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Discover career opportunities matched to your verified skills and learning achievements
              </p>
            </div>

            {/* Search Section */}
            <Card className="max-w-4xl mx-auto shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Search by job title, skills, or company..."
                      className="h-12 text-lg pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex-1 relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Location (Lagos, Abuja, Remote...)"
                      className="h-12 text-lg pl-10"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                    />
                  </div>
                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="h-12 w-full md:w-[180px]">
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {uniqueDepartments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remoteOnly}
                      onChange={(e) => setRemoteOnly(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">Remote only</span>
                  </label>
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Clear filters
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-primary mb-1">{totalCount}+</div>
                <div className="text-sm text-muted-foreground">Active Jobs</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-primary mb-1">{uniqueCompanies.length}+</div>
                <div className="text-sm text-muted-foreground">Companies</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-primary mb-1">{uniqueLocations.length}+</div>
                <div className="text-sm text-muted-foreground">Locations</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-primary mb-1">
                  {jobs.filter(j => j.is_remote).length}
                </div>
                <div className="text-sm text-muted-foreground">Remote Jobs</div>
              </div>
            </div>
          </div>
        </section>

        {/* Jobs Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  {hasActiveFilters ? 'Search Results' : 'Featured Opportunities'}
                </h2>
                <p className="text-muted-foreground">
                  {isLoading ? 'Loading jobs...' : `${totalCount} jobs found`}
                </p>
              </div>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                More Filters
              </Button>
            </div>

            {isLoading ? (
              <div className="grid gap-6">
                {[...Array(5)].map((_, i) => (
                  <JobCardSkeleton key={i} />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <Card className="p-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or check back later for new opportunities.
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </Card>
            ) : (
              <>
                {/* Featured Jobs */}
                {!hasActiveFilters && featuredJobs.length > 0 && (
                  <div className="grid gap-6 mb-8">
                    {featuredJobs.map((job) => (
                      <JobCard key={job.id} job={job} featured />
                    ))}
                  </div>
                )}

                {/* Regular Jobs */}
                <div className="grid gap-6">
                  {(hasActiveFilters ? jobs : regularJobs).map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </>
            )}

            {jobs.length > 0 && jobs.length < totalCount && (
              <div className="text-center mt-12">
                <Button size="lg" variant="outline">
                  Load More Jobs <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* AI Matching Features */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4">
                <TrendingUp className="mr-2 h-4 w-4" />
                AI-Powered Matching
              </Badge>
              <h2 className="text-3xl font-bold mb-6">Why Recraft Jobs Works Better</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Our AI technology understands your learning journey and matches you with perfect opportunities
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center p-6">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Verified Skills</h3>
                <p className="text-sm text-muted-foreground">
                  Your Recraft certificates automatically validate your skills to employers
                </p>
              </Card>
              
              <Card className="text-center p-6">
                <TrendingUp className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Smart Matching</h3>
                <p className="text-sm text-muted-foreground">
                  AI analyzes your learning progress to find the perfect job fit
                </p>
              </Card>
              
              <Card className="text-center p-6">
                <Users className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">Community Network</h3>
                <p className="text-sm text-muted-foreground">
                  Connect with fellow Recraft graduates and industry professionals
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-16 px-4 bg-gradient-to-r from-primary to-secondary text-white">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Ready to Find Your Next Opportunity?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Join thousands of professionals who found their dream jobs through Recraft
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/auth?signup=true">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-primary hover:bg-white/90"
                >
                  <Search className="mr-2 h-5 w-5" />
                  Start Job Search
                </Button>
              </Link>
              <Link to="/learn">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-white hover:bg-white/10"
                >
                  Upgrade Your Skills First <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default RecraftJobsPortal;
