import React, { useState } from 'react';
import { NativeInput } from '@/components/mobile/enhanced/NativeInput';
import { NativeButton } from '@/components/mobile/enhanced/NativeButton';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { User, Mail, Phone, MapPin, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  dateOfBirth: string;
  agreeToTerms: boolean;
  agreeToPrivacy: boolean;
}

interface MobileSignatureFormProps {
  onComplete: (data: FormData) => void;
  onBack: () => void;
  initialData?: Partial<FormData>;
}

export const MobileSignatureForm: React.FC<MobileSignatureFormProps> = ({
  onComplete,
  onBack,
  initialData
}) => {
  const [formData, setFormData] = useState<FormData>({
    firstName: initialData?.firstName || '',
    lastName: initialData?.lastName || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    city: initialData?.city || '',
    state: initialData?.state || '',
    zipCode: initialData?.zipCode || '',
    dateOfBirth: initialData?.dateOfBirth || '',
    agreeToTerms: initialData?.agreeToTerms || false,
    agreeToPrivacy: initialData?.agreeToPrivacy || false
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    if (!formData.agreeToPrivacy) {
      newErrors.agreeToPrivacy = 'You must agree to the privacy policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onComplete(formData);
      toast.success('Personal information saved');
    } else {
      toast.error('Please correct the errors in the form');
    }
  };

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="text-center space-y-2">
        <User className="h-8 w-8 mx-auto text-primary" />
        <h2 className="text-xl font-semibold">Personal Information</h2>
        <p className="text-sm text-muted-foreground">
          Please provide your details for the signature process
        </p>
      </div>

      {/* Form */}
      <Card className="p-4 space-y-4">
        {/* Name Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NativeInput
              label="First Name"
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              error={errors.firstName}
              placeholder="John"
              autoComplete="given-name"
            />
            <NativeInput
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              error={errors.lastName}
              placeholder="Doe"
              autoComplete="family-name"
            />
          </div>
        </div>

        {/* Contact Section */}
        <div className="space-y-4">
          <NativeInput
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            error={errors.email}
            placeholder="john.doe@example.com"
            autoComplete="email"
          />
          
          <NativeInput
            label="Phone Number"
            type="tel"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            error={errors.phone}
            placeholder="(555) 123-4567"
            autoComplete="tel"
          />
        </div>

        {/* Address Section */}
        <div className="space-y-4">
          <NativeInput
            label="Street Address"
            value={formData.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            error={errors.address}
            placeholder="123 Main Street"
            autoComplete="street-address"
          />
          
          <div className="grid grid-cols-2 gap-3">
            <NativeInput
              label="City"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              error={errors.city}
              placeholder="New York"
              autoComplete="address-level2"
            />
            
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                State
              </Label>
              <Select
                value={formData.state}
                onValueChange={(value) => handleInputChange('state', value)}
              >
                <SelectTrigger className="min-h-[44px]">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {states.map(state => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.state && (
                <p className="text-sm text-red-600" role="alert">
                  {errors.state}
                </p>
              )}
            </div>
          </div>
          
          <NativeInput
            label="ZIP Code"
            value={formData.zipCode}
            onChange={(e) => handleInputChange('zipCode', e.target.value)}
            error={errors.zipCode}
            placeholder="10001"
            autoComplete="postal-code"
          />
        </div>

        {/* Date of Birth */}
        <NativeInput
          label="Date of Birth"
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
          error={errors.dateOfBirth}
          autoComplete="bday"
        />

        {/* Legal Agreements */}
        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-start space-x-3">
            <Checkbox
              id="terms"
              checked={formData.agreeToTerms}
              onCheckedChange={(checked) => handleInputChange('agreeToTerms', checked as boolean)}
            />
            <div className="space-y-1 leading-none">
              <Label
                htmlFor="terms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the Terms and Conditions
              </Label>
              {errors.agreeToTerms && (
                <p className="text-sm text-red-600" role="alert">
                  {errors.agreeToTerms}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Checkbox
              id="privacy"
              checked={formData.agreeToPrivacy}
              onCheckedChange={(checked) => handleInputChange('agreeToPrivacy', checked as boolean)}
            />
            <div className="space-y-1 leading-none">
              <Label
                htmlFor="privacy"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the Privacy Policy
              </Label>
              {errors.agreeToPrivacy && (
                <p className="text-sm text-red-600" role="alert">
                  {errors.agreeToPrivacy}
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="space-y-3">
        <NativeButton
          onClick={handleSubmit}
          className="w-full"
          hapticStyle="medium"
        >
          Continue to Signing
        </NativeButton>

        <NativeButton
          variant="outline"
          onClick={onBack}
          className="w-full"
        >
          Back to Documents
        </NativeButton>
      </div>
    </div>
  );
};