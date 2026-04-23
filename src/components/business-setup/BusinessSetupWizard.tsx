
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { BusinessSetupService } from '@/services/business-setup/BusinessSetupService';
import { BusinessSetupServiceType, BusinessSetupBookingRequest } from '@/types/business-platform';

interface BusinessSetupWizardProps {
  onComplete?: (bookingId: string) => void;
}

const BusinessSetupWizard: React.FC<BusinessSetupWizardProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  
  const [formData, setFormData] = useState<Partial<BusinessSetupBookingRequest>>({
    service_id: '',
    service_type: 'business_registration',
    contact_info: {
      name: '',
      email: '',
      phone: '',
      company_name: ''
    },
    urgency_level: 'standard',
    additional_services: [],
    special_requirements: '',
    consultation_preferred: false,
    timeline: '2-3 weeks',
    total_amount: 0
  });

  useEffect(() => {
    const loadServices = async () => {
      try {
        const services = await BusinessSetupService.getAllServices();
        setAvailableServices(services);
      } catch (error) {
        console.error('Error loading services:', error);
        toast.error('Failed to load available services');
      }
    };
    loadServices();
  }, []);

  const steps = [
    'Service Selection',
    'Contact Information', 
    'Requirements',
    'Review & Payment'
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...((prev as any)[parent] || {}),
            [child]: value
          }
        };
      }
      return {
        ...prev,
        [field]: value
      };
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const bookingId = await BusinessSetupService.createBusinessSetupBooking(formData as BusinessSetupBookingRequest);
      toast.success('Business setup booking created successfully!');
      onComplete?.(bookingId);
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const renderServiceSelection = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="service_type">Service Type</Label>
        <Select value={formData.service_type} onValueChange={(value) => handleInputChange('service_type', value as BusinessSetupServiceType)}>
          <SelectTrigger>
            <SelectValue placeholder="Select service type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="business_registration">Business Registration</SelectItem>
            <SelectItem value="virtual_office_setup">Virtual Office Setup</SelectItem>
            <SelectItem value="compliance_consultation">Compliance Consultation</SelectItem>
            <SelectItem value="tax_registration">Tax Registration</SelectItem>
            <SelectItem value="permit_assistance">Permit Assistance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="urgency_level">Urgency Level</Label>
        <Select value={formData.urgency_level} onValueChange={(value) => handleInputChange('urgency_level', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select urgency level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="standard">Standard (2-3 weeks)</SelectItem>
            <SelectItem value="expedited">Expedited (1 week)</SelectItem>
            <SelectItem value="rush">Rush (3-5 days)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="timeline">Expected Timeline</Label>
        <Input
          id="timeline"
          value={formData.timeline}
          onChange={(e) => handleInputChange('timeline', e.target.value)}
          placeholder="e.g., 2-3 weeks"
        />
      </div>
    </div>
  );

  const renderContactInformation = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          value={formData.contact_info?.name || ''}
          onChange={(e) => handleInputChange('contact_info.name', e.target.value)}
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.contact_info?.email || ''}
          onChange={(e) => handleInputChange('contact_info.email', e.target.value)}
          placeholder="Enter your email"
        />
      </div>

      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          value={formData.contact_info?.phone || ''}
          onChange={(e) => handleInputChange('contact_info.phone', e.target.value)}
          placeholder="Enter your phone number"
        />
      </div>

      <div>
        <Label htmlFor="company_name">Company Name (Optional)</Label>
        <Input
          id="company_name"
          value={formData.contact_info?.company_name || ''}
          onChange={(e) => handleInputChange('contact_info.company_name', e.target.value)}
          placeholder="Enter company name"
        />
      </div>
    </div>
  );

  const renderRequirements = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="special_requirements">Special Requirements</Label>
        <Textarea
          id="special_requirements"
          value={formData.special_requirements || ''}
          onChange={(e) => handleInputChange('special_requirements', e.target.value)}
          placeholder="Any special requirements or notes"
          rows={4}
        />
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="consultation_preferred"
          checked={formData.consultation_preferred}
          onCheckedChange={(checked) => handleInputChange('consultation_preferred', checked)}
        />
        <Label htmlFor="consultation_preferred">I would like a consultation call</Label>
      </div>
    </div>
  );

  const renderReviewAndPayment = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Review Your Information</h3>
      
      <div className="border rounded-lg p-4 space-y-2">
        <p><strong>Service:</strong> {formData.service_type?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
        <p><strong>Urgency:</strong> {formData.urgency_level}</p>
        <p><strong>Timeline:</strong> {formData.timeline}</p>
        <p><strong>Name:</strong> {formData.contact_info?.name}</p>
        <p><strong>Email:</strong> {formData.contact_info?.email}</p>
        <p><strong>Phone:</strong> {formData.contact_info?.phone}</p>
        {formData.contact_info?.company_name && <p><strong>Company:</strong> {formData.contact_info.company_name}</p>}
        <p><strong>Consultation:</strong> {formData.consultation_preferred ? 'Yes' : 'No'}</p>
      </div>

      <div className="border rounded-lg p-4">
        <p className="text-lg font-semibold">Total Amount: ₦{formData.total_amount?.toLocaleString() || '0'}</p>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderServiceSelection();
      case 1:
        return renderContactInformation();
      case 2:
        return renderRequirements();
      case 3:
        return renderReviewAndPayment();
      default:
        return null;
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Business Setup Wizard</CardTitle>
        <div className="flex items-center space-x-2">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`flex-1 h-2 rounded ${
                index <= currentStep ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Step {currentStep + 1} of {steps.length}: {steps[currentStep]}
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {renderCurrentStep()}

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            Back
          </Button>

          {currentStep < steps.length - 1 ? (
            <Button onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? 'Creating...' : 'Complete Setup'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BusinessSetupWizard;
