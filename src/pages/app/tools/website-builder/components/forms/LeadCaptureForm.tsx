import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, User, Phone, MessageSquare, Send, Check } from 'lucide-react';
import { useWebsiteBuilder } from '../../hooks/useWebsiteBuilder';

interface LeadCaptureFormProps {
  title?: string;
  description?: string;
  fields?: {
    name?: boolean;
    email?: boolean;
    phone?: boolean;
    message?: boolean;
    custom?: Array<{
      label: string;
      type: 'text' | 'email' | 'tel' | 'textarea';
      required?: boolean;
    }>;
  };
  submitText?: string;
  successMessage?: string;
  source?: string;
  className?: string;
}

const LeadCaptureForm: React.FC<LeadCaptureFormProps> = ({
  title = 'Get Started Today',
  description = 'Fill out the form below and we\'ll get back to you shortly.',
  fields = { name: true, email: true, phone: false, message: false },
  submitText = 'Submit',
  successMessage = 'Thank you! We\'ll be in touch soon.',
  source = 'landing_page',
  className = ''
}) => {
  const { captureFormLead, trackEvent, currentPageId } = useWebsiteBuilder();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (fields.email && !formData.email) {
      newErrors.email = 'Email is required';
    } else if (fields.email && formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (fields.name && !formData.name) {
      newErrors.name = 'Name is required';
    }

    if (fields.phone && formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Validate custom fields
    fields.custom?.forEach(customField => {
      if (customField.required && !formData[customField.label]) {
        newErrors[customField.label] = `${customField.label} is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Track form submission attempt
      if (currentPageId) {
        await trackEvent(currentPageId, 'form_submit_attempt', formData);
      }

      const leadData = {
        email: formData.email,
        name: formData.name,
        phone: formData.phone,
        source,
        additional_data: {
          message: formData.message,
          ...Object.fromEntries(
            Object.entries(formData).filter(([key]) => 
              !['email', 'name', 'phone', 'message'].includes(key)
            )
          )
        }
      };

      const success = await captureFormLead(leadData);
      
      if (success) {
        setIsSubmitted(true);
        setFormData({});
      }
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-medium mb-2">Success!</h3>
          <p className="text-muted-foreground">{successMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.name && (
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter your full name"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>
          )}

          {fields.email && (
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email Address *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter your email"
                className={errors.email ? 'border-red-500' : ''}
                required
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>
          )}

          {fields.phone && (
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Phone Number
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter your phone number"
                className={errors.phone ? 'border-red-500' : ''}
              />
              {errors.phone && (
                <p className="text-sm text-red-500">{errors.phone}</p>
              )}
            </div>
          )}

          {fields.message && (
            <div className="space-y-2">
              <Label htmlFor="message" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Message
              </Label>
              <Textarea
                id="message"
                rows={4}
                value={formData.message || ''}
                onChange={(e) => handleInputChange('message', e.target.value)}
                placeholder="Tell us more about your needs..."
                className={errors.message ? 'border-red-500' : ''}
              />
              {errors.message && (
                <p className="text-sm text-red-500">{errors.message}</p>
              )}
            </div>
          )}

          {fields.custom?.map((customField, index) => (
            <div key={index} className="space-y-2">
              <Label htmlFor={customField.label} className="flex items-center gap-2">
                {customField.label}
                {customField.required && <Badge variant="secondary" className="text-xs">Required</Badge>}
              </Label>
              {customField.type === 'textarea' ? (
                <Textarea
                  id={customField.label}
                  rows={3}
                  value={formData[customField.label] || ''}
                  onChange={(e) => handleInputChange(customField.label, e.target.value)}
                  className={errors[customField.label] ? 'border-red-500' : ''}
                />
              ) : (
                <Input
                  id={customField.label}
                  type={customField.type}
                  value={formData[customField.label] || ''}
                  onChange={(e) => handleInputChange(customField.label, e.target.value)}
                  className={errors[customField.label] ? 'border-red-500' : ''}
                />
              )}
              {errors[customField.label] && (
                <p className="text-sm text-red-500">{errors[customField.label]}</p>
              )}
            </div>
          ))}

          <Button
            type="submit"
            className="w-full gap-2"
            disabled={isSubmitting}
            size="lg"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {submitText}
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            We respect your privacy and will never share your information.
          </p>
        </form>
      </CardContent>
    </Card>
  );
};

export default LeadCaptureForm;