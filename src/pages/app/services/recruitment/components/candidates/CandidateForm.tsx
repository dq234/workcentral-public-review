
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { createCandidate, updateCandidate } from "../../services";
import { Candidate } from "../../types/recruitmentTypes";
import { toast } from "sonner";

interface CandidateFormProps {
  initialData?: Candidate;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CandidateForm: React.FC<CandidateFormProps> = ({ 
  initialData, 
  onSuccess,
  onCancel
}) => {
  const [formData, setFormData] = useState<Partial<Candidate>>(
    initialData || {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      resume_url: '',
      cover_letter_url: '',
      skills: [],
      experience_years: undefined,
      education: '',
      status: 'new', // Set default value
      notes: '',
      source: ''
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
  
  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skillsArray = e.target.value.split(',').map(skill => skill.trim());
    setFormData({
      ...formData,
      skills: skillsArray
    });
  };
  
  const handleStatusChange = (value: string) => {
    setFormData({
      ...formData,
      status: value as Candidate['status']
    });
  };
  
  const handleExperienceYearsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const years = parseInt(e.target.value);
    setFormData({
      ...formData,
      experience_years: isNaN(years) ? undefined : years
    });
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Ensure required fields are present
      if (!formData.first_name || !formData.last_name || !formData.email) {
        toast.error('Please fill in all required fields');
        setIsSubmitting(false);
        return;
      }
      
      // Create the candidate data with required status field
      const candidateData: Omit<Candidate, 'id' | 'created_at' | 'updated_at'> = {
        first_name: formData.first_name!,
        last_name: formData.last_name!,
        email: formData.email!,
        phone: formData.phone,
        resume_url: formData.resume_url,
        cover_letter_url: formData.cover_letter_url,
        skills: formData.skills,
        experience_years: formData.experience_years,
        education: formData.education,
        status: formData.status || 'new', // Ensure status is not undefined
        notes: formData.notes,
        source: formData.source
      };
      
      if (initialData?.id) {
        await updateCandidate(initialData.id, formData);
      } else {
        await createCandidate(candidateData);
      }
      
      toast.success(`Candidate ${initialData ? 'updated' : 'added'} successfully`);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error submitting candidate form:', error);
      toast.error('Failed to save candidate');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Candidate' : 'Add New Candidate'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="required">First Name</Label>
              <Input
                id="first_name"
                name="first_name"
                value={formData.first_name || ''}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="last_name" className="required">Last Name</Label>
              <Input
                id="last_name"
                name="last_name"
                value={formData.last_name || ''}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="required">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email || ''}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="resume_url">Resume URL</Label>
              <Input
                id="resume_url"
                name="resume_url"
                value={formData.resume_url || ''}
                onChange={handleChange}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cover_letter_url">Cover Letter URL</Label>
              <Input
                id="cover_letter_url"
                name="cover_letter_url"
                value={formData.cover_letter_url || ''}
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="skills">Skills (comma separated)</Label>
              <Input
                id="skills"
                name="skills"
                value={formData.skills?.join(', ') || ''}
                onChange={handleSkillsChange}
                placeholder="React, TypeScript, Node.js"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="experience_years">Years of Experience</Label>
              <Input
                id="experience_years"
                name="experience_years"
                type="number"
                value={formData.experience_years || ''}
                onChange={handleExperienceYearsChange}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="education">Education</Label>
            <Input
              id="education"
              name="education"
              value={formData.education || ''}
              onChange={handleChange}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={formData.status || 'new'} 
                onValueChange={handleStatusChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="screening">Screening</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="hired">Hired</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Input
                id="source"
                name="source"
                value={formData.source || ''}
                onChange={handleChange}
                placeholder="LinkedIn, Referral, etc."
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={formData.notes || ''}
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
            {isSubmitting ? 'Saving...' : initialData ? 'Update Candidate' : 'Add Candidate'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default CandidateForm;
