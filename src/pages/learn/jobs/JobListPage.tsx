import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, MapPin, Clock, Building2, Filter } from 'lucide-react';
import { recruitmentService, type Job } from '@/services/recruitmentService';

const JobListPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);

  const employmentTypes = ['full-time', 'part-time', 'contract', 'internship', 'temporary'];

  useEffect(() => {
    loadJobs();
    loadFilters();
  }, []);

  const loadJobs = async () => {
    try {
      const jobsData = await recruitmentService.getPublicJobs({
        search: searchTerm,
        department: selectedDepartment,
        location: selectedLocation,
        type: selectedType
      });
      setJobs(jobsData);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFilters = async () => {
    try {
      const [depts, locs] = await Promise.all([
        recruitmentService.getDepartments(),
        recruitmentService.getLocations()
      ]);
      setDepartments(depts);
      setLocations(locs);
    } catch (error) {
      console.error('Error loading filters:', error);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [searchTerm, selectedDepartment, selectedLocation, selectedType]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDepartment('');
    setSelectedLocation('');
    setSelectedType('');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Open Positions
          </h1>
          <p className="text-lg text-muted-foreground">
            Find your next opportunity with companies that value your potential
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-muted/30 rounded-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search jobs by title or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-2 border border-input bg-background rounded-md"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-3 py-2 border border-input bg-background rounded-md"
            >
              <option value="">All Locations</option>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-input bg-background rounded-md"
            >
              <option value="">All Types</option>
              {employmentTypes.map(type => (
                <option key={type} value={type}>
                  {type.replace('-', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-muted-foreground">
              {jobs.length} position{jobs.length !== 1 ? 's' : ''} found
            </p>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading opportunities...</p>
            </div>
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-all duration-200 hover:border-primary/20">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <h2 className="text-xl font-semibold text-foreground hover:text-primary transition-colors">
                          <Link to={`/learn/jobs/${job.id}`}>
                            {job.title}
                          </Link>
                        </h2>
                        {job.employment_type && (
                          <Badge variant="secondary" className="capitalize">
                            {job.employment_type.replace('-', ' ')}
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-3">
                        {job.department && (
                          <div className="flex items-center gap-1">
                            <Building2 className="h-4 w-4" />
                            <span>{job.department}</span>
                          </div>
                        )}
                        {job.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{job.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {job.salary_min && job.salary_max && (
                        <p className="text-primary font-semibold mb-3">
                          {job.currency} {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()}
                        </p>
                      )}

                      <p className="text-muted-foreground line-clamp-2 mb-4">
                        {job.description_md ? job.description_md.substring(0, 300) + '...' : 'Join our team and make an impact.'}
                      </p>

                      {job.requirements && job.requirements.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {job.requirements.slice(0, 3).map((requirement, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {requirement}
                            </Badge>
                          ))}
                          {job.requirements.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{job.requirements.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 lg:mt-0 lg:ml-6 flex flex-col gap-2">
                      <Button asChild className="w-full lg:w-auto">
                        <Link to={`/learn/jobs/${job.id}`}>
                          View Details
                        </Link>
                      </Button>
                      <Button variant="outline" asChild className="w-full lg:w-auto">
                        <Link to={`/learn/jobs/${job.id}/apply`}>
                          Quick Apply
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-16">
              <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No positions found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search criteria or check back later for new opportunities
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* Load More (if implementing pagination) */}
        {jobs.length > 0 && (
          <div className="text-center mt-12">
            <p className="text-sm text-muted-foreground mb-4">
              Showing {jobs.length} of {jobs.length} positions
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobListPage;