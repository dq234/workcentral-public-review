
import React, { useEffect, useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
import { fetchJobPostings, deleteJobPosting } from "../../services";
import { JobPosting } from "../../types/recruitmentTypes";
import { toast } from "sonner";
import JobPostingForm from "./JobPostingForm";
import { formatDistanceToNow } from 'date-fns';

const JobPostingsList: React.FC = () => {
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  const loadJobPostings = async () => {
    setIsLoading(true);
    try {
      const data = await fetchJobPostings();
      setJobPostings(data);
    } catch (error) {
      console.error('Error loading job postings:', error);
      toast.error('Failed to load job postings');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    loadJobPostings();
  }, []);
  
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;
    
    try {
      await deleteJobPosting(id);
      loadJobPostings(); // Reload the list
    } catch (error) {
      console.error('Error deleting job posting:', error);
      toast.error('Failed to delete job posting');
    }
  };
  
  const handleEditSuccess = () => {
    setIsEditDialogOpen(false);
    loadJobPostings(); // Reload the list
  };
  
  const handleViewJob = (job: JobPosting) => {
    setSelectedJob(job);
    setIsViewDialogOpen(true);
  };
  
  const handleEditJob = (job: JobPosting) => {
    setSelectedJob(job);
    setIsEditDialogOpen(true);
  };
  
  const getStatusBadge = (status: JobPosting['status']) => {
    switch (status) {
      case 'published':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Published</Badge>;
      case 'draft':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Draft</Badge>;
      case 'closed':
        return <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300">Closed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Job Postings</CardTitle>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Add New Posting</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <JobPostingForm 
                onSuccess={() => {
                  loadJobPostings();
                  toast.success('Job posting created successfully');
                }}
              />
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : jobPostings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No job postings found. Create your first job posting to get started.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Posted</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobPostings.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{job.title}</TableCell>
                      <TableCell>{job.location}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {job.job_type.replace('-', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(job.status)}</TableCell>
                      <TableCell>
                        {job.published_at 
                          ? formatDistanceToNow(new Date(job.published_at), { addSuffix: true }) 
                          : 'Not published'}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewJob(job)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditJob(job)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDelete(job.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          {selectedJob && (
            <JobPostingForm 
              initialData={selectedJob}
              onSuccess={handleEditSuccess}
              onCancel={() => setIsEditDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          {selectedJob && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{selectedJob.title}</CardTitle>
                {getStatusBadge(selectedJob.status)}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Location</h4>
                    <p>{selectedJob.location}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Job Type</h4>
                    <p className="capitalize">{selectedJob.job_type.replace('-', ' ')}</p>
                  </div>
                  {selectedJob.department && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Department</h4>
                      <p>{selectedJob.department}</p>
                    </div>
                  )}
                  {selectedJob.salary_range && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Salary Range</h4>
                      <p>{selectedJob.salary_range}</p>
                    </div>
                  )}
                  {selectedJob.experience_level && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Experience Level</h4>
                      <p>{selectedJob.experience_level}</p>
                    </div>
                  )}
                  {selectedJob.deadline && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground">Application Deadline</h4>
                      <p>{new Date(selectedJob.deadline).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
                  <p className="text-sm whitespace-pre-line">{selectedJob.description}</p>
                </div>
                
                {selectedJob.responsibilities && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Responsibilities</h4>
                    <p className="text-sm whitespace-pre-line">{selectedJob.responsibilities}</p>
                  </div>
                )}
                
                {selectedJob.requirements && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">Requirements</h4>
                    <p className="text-sm whitespace-pre-line">{selectedJob.requirements}</p>
                  </div>
                )}
                
                <div className="flex justify-between text-xs text-muted-foreground pt-4 border-t">
                  <p>
                    Created: {new Date(selectedJob.created_at).toLocaleDateString()}
                  </p>
                  {selectedJob.published_at && (
                    <p>
                      Published: {new Date(selectedJob.published_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default JobPostingsList;
