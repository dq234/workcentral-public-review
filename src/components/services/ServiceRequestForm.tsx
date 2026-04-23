
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface ServiceRequestFormProps {
  serviceType: 'recruitment' | 'training';
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({ 
  serviceType, 
  onSuccess, 
  onCancel 
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    serviceCategory: '',
    requirements: '',
    timeline: '',
    budget: ''
  });

  const recruitmentCategories = [
    'Executive Search',
    'Volume Recruitment',
    'Technical Positions',
    'Graduate Recruitment',
    'Temporary Staffing'
  ];

  const trainingCategories = [
    'Corporate Training',
    'Professional Workshops',
    'Certification Programs',
    'Leadership Development',
    'Technical Training'
  ];

  const categories = serviceType === 'recruitment' ? recruitmentCategories : trainingCategories;

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Request Submitted Successfully",
        description: `Your ${serviceType} service request has been received. We'll contact you within 24 hours.`,
      });

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="company">Company Name</Label>
          <Input
            id="company"
            value={formData.company}
            onChange={(e) => handleInputChange('company', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="serviceCategory">Service Category *</Label>
        <Select value={formData.serviceCategory} onValueChange={(value) => handleInputChange('serviceCategory', value)}>
          <SelectTrigger>
            <SelectValue placeholder={`Select ${serviceType} category`} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements">
          {serviceType === 'recruitment' ? 'Job Requirements & Description' : 'Training Requirements & Objectives'} *
        </Label>
        <Textarea
          id="requirements"
          value={formData.requirements}
          onChange={(e) => handleInputChange('requirements', e.target.value)}
          placeholder={
            serviceType === 'recruitment' 
              ? 'Please describe the role, required skills, experience level, and any specific requirements...'
              : 'Please describe your training needs, learning objectives, number of participants...'
          }
          rows={4}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="timeline">Timeline</Label>
          <Select value={formData.timeline} onValueChange={(value) => handleInputChange('timeline', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select timeline" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="immediate">Immediate (Within 1 week)</SelectItem>
              <SelectItem value="short">Short-term (1-4 weeks)</SelectItem>
              <SelectItem value="medium">Medium-term (1-3 months)</SelectItem>
              <SelectItem value="long">Long-term (3+ months)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="budget">Budget Range (Optional)</Label>
          <Select value={formData.budget} onValueChange={(value) => handleInputChange('budget', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select budget range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="under-100k">Under ₦100,000</SelectItem>
              <SelectItem value="100k-500k">₦100,000 - ₦500,000</SelectItem>
              <SelectItem value="500k-1m">₦500,000 - ₦1,000,000</SelectItem>
              <SelectItem value="1m-5m">₦1,000,000 - ₦5,000,000</SelectItem>
              <SelectItem value="over-5m">Over ₦5,000,000</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-6">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Request'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default ServiceRequestForm;
