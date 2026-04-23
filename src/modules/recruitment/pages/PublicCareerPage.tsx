
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Building, Clock, DollarSign, Search } from 'lucide-react';
import { toJobPosting, type JobPosting } from '../types/enhanced';
import { JobsListStructuredData, type JobData } from '@/components/seo/JobsStructuredData';

const PublicCareerPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<JobPosting[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [searchTerm, selectedLocation, jobs]);

  const loadJobs = async () => {
    try {
      // Use v_job_postings compatibility view for published jobs
      const { data, error } = await supabase
        .from('v_job_postings')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const convertedJobs = data.map(job => toJobPosting(job));
        setJobs(convertedJobs);
      }
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterJobs = () => {
    let filtered = jobs;

    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.organizations?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedLocation) {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(selectedLocation.toLowerCase())
      );
    }

    setFilteredJobs(filtered);
  };

  const uniqueLocations = Array.from(new Set(jobs.map(job => job.location)));

  // Map JobPosting → JobData for structured data
  const jobDataForSchema: JobData[] = useMemo(() =>
    jobs.map(job => ({
      id: job.id,
      title: job.title,
      company: job.organizations?.name,
      location: job.location,
      employment_type: job.employment_type,
      job_description: job.description,
      experience_level: job.experience_level,
      created_at: job.created_at,
    })),
    [jobs]
  );

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading job opportunities...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <JobsListStructuredData jobs={jobDataForSchema} />
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Join Our Team</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Discover exciting career opportunities and become part of our growing team.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="px-3 py-2 border rounded-md"
        >
          <option value="">All Locations</option>
          {uniqueLocations.map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </div>

      {/* Job Listings */}
      <div className="grid gap-6">
        {filteredJobs.map((job) => (
          <Card key={job.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {job.organizations?.logo_url && (
                    <img
                      src={job.organizations.logo_url}
                      alt={job.organizations.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <CardTitle className="text-xl">{job.title}</CardTitle>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building className="h-4 w-4" />
                      <span>{job.organizations?.name || 'Company'}</span>
                      {job.organizations?.website && (
                        <span>• <a href={job.organizations.website} target="_blank" rel="noopener noreferrer" className="hover:underline">Website</a></span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant="outline">{job.job_type}</Badge>
                  {job.salary_range && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <DollarSign className="h-3 w-3" />
                      <span>{job.salary_range}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{job.employment_type || 'Full-time'}</span>
                  </div>
                  {job.experience_level && (
                    <Badge variant="secondary">{job.experience_level}</Badge>
                  )}
                </div>

                <p className="text-muted-foreground line-clamp-2">
                  {job.description}
                </p>

                {job.responsibilities && (
                  <div>
                    <h4 className="font-medium mb-2">Key Responsibilities:</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {job.responsibilities}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4">
                  <div className="text-sm text-muted-foreground">
                    Posted {new Date(job.created_at).toLocaleDateString()}
                  </div>
                  <Button>Apply Now</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredJobs.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No jobs found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default PublicCareerPage;
