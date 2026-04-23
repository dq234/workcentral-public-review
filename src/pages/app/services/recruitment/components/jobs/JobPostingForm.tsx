
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { createJobPosting, updateJobPosting } from "../../services";
import { JobPosting } from "../../types/recruitmentTypes";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

interface JobPostingFormProps {
  initialData?: JobPosting;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const JobPostingForm: React.FC<JobPostingFormProps> = ({ 
  initialData, 
  onSuccess,
  onCancel
}) => {
  const { user } = useAuth();
  
  const [formData, setFormData] = useState<Partial<JobPosting>>(
    initialData || {
      title: '',
      description: '',
      requirements: '',
      responsibilities: '',
      location: '',
      job_type: 'full-time',
      salary_range: '',
      department: '',
      experience_level: '',
      deadline: undefined,
      status: 'draft'
    }
  );
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleStatusChange = (value: string) => {
    const newStatus = value as JobPosting['status'];
    const updates: Partial<JobPosting> = { status: newStatus };
    
    // If changing to published, set published_at
    if (newStatus === 'published' && formData.status !== 'published') {
      updates.published_at = new Date();
    }
    
    setFormData({
      ...formData,
      ...updates
    });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      toast.error('You must be logged in to create a job posting');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Ensure required fields are present
      if (!formData.title || !formData.description || !formData.location || !formData.job_type) {
        toast.error('Please fill in all required fields');
        setIsSubmitting(false);
        return;
      }
      
      if (initialData?.id) {
        await updateJobPosting(initialData.id, formData);
      } else {
        // For new postings, include the created_by field
        const newJobPosting: Omit<JobPosting, 'id' | 'created_at' | 'updated_at'> = {
          ...formData as any, // Cast to any to work around TypeScript limitations
          created_by: user.id,
          status: formData.status || 'draft',
          title: formData.title!,
          description: formData.description!,
          location: formData.location!,
          job_type: formData.job_type!
        };
        
        await createJobPosting(newJobPosting);
      }
      
      toast.success(`Job posting ${initialData ? 'updated' : 'created'} successfully`);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error submitting job posting form:', error);
      toast.error('Failed to save job posting');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Job Posting' : 'Create New Job Posting'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="required">Job Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title || ''}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location" className="required">Location</Label>
              <Input
                id="location"
                name="location"
                value={formData.location || ''}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="job_type" className="required">Job Type</Label>
              <Select 
                value={formData.job_type || 'full-time'} 
                onValueChange={(value) => setFormData({...formData, job_type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full Time</SelectItem>
                  <SelectItem value="part-time">Part Time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="temporary">Temporary</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                name="department"
                value={formData.department || ''}
                onChange={handleChange}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="salary_range">Salary Range</Label>
              <Input
                id="salary_range"
                name="salary_range"
                value={formData.salary_range || ''}
                onChange={handleChange}
                placeholder="e.g. ₦150,000 - ₦250,000"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="experience_level">Experience Level</Label>
              <Input
                id="experience_level"
                name="experience_level"
                value={formData.experience_level || ''}
                onChange={handleChange}
                placeholder="e.g. 2+ years, Junior, Senior"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="deadline">Application Deadline</Label>
              <Input
                id="deadline"
                name="deadline"
                type="date"
                value={formData.deadline ? new Date(formData.deadline).toISOString().split('T')[0] : ''}
                onChange={(e) => setFormData({...formData, deadline: e.target.value ? new Date(e.target.value) : undefined})}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status || 'draft'} 
              onValueChange={handleStatusChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description" className="required">Job Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              rows={4}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="responsibilities">Responsibilities</Label>
            <Textarea
              id="responsibilities"
              name="responsibilities"
              value={formData.responsibilities || ''}
              onChange={handleChange}
              rows={4}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="requirements">Requirements</Label>
            <Textarea
              id="requirements"
              name="requirements"
              value={formData.requirements || ''}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </CardContent>
        
        <CardFooter className="flex justify-between">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : initialData ? 'Update Job Posting' : 'Create Job Posting'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default JobPostingForm;
