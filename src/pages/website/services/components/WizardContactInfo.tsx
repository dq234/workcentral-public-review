
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ContactInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  businessType?: string;
}

interface WizardContactInfoProps {
  contactInfo: ContactInfo;
  onContactInfoChange: (info: ContactInfo) => void;
}

const businessTypes = [
  { value: 'sole_proprietor', label: 'Sole Proprietorship' },
  { value: 'llc', label: 'Limited Liability Company (LLC)' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'ngo', label: 'NGO / Non-Profit' },
  { value: 'startup', label: 'Startup' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'other', label: 'Other' }
];

const WizardContactInfo: React.FC<WizardContactInfoProps> = ({
  contactInfo,
  onContactInfoChange
}) => {
  const handleChange = (field: keyof ContactInfo, value: string) => {
    onContactInfoChange({
      ...contactInfo,
      [field]: value
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <p className="text-muted-foreground">
          Please provide your details to complete the subscription setup.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            placeholder="Enter your first name"
            value={contactInfo.firstName}
            onChange={(e) => handleChange('firstName', e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            placeholder="Enter your last name"
            value={contactInfo.lastName}
            onChange={(e) => handleChange('lastName', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address *</Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={contactInfo.email}
          onChange={(e) => handleChange('email', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number *</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="+234 800 000 0000"
          value={contactInfo.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="companyName">Company Name *</Label>
        <Input
          id="companyName"
          placeholder="Your company or business name"
          value={contactInfo.companyName}
          onChange={(e) => handleChange('companyName', e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">
          This will be used for your virtual office address
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="businessType">Business Type</Label>
        <Select
          value={contactInfo.businessType}
          onValueChange={(value) => handleChange('businessType', value)}
        >
          <SelectTrigger id="businessType">
            <SelectValue placeholder="Select your business type" />
          </SelectTrigger>
          <SelectContent>
            {businessTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-muted/50 rounded-lg p-4 mt-6">
        <p className="text-sm text-muted-foreground">
          <strong>Privacy Note:</strong> Your information is secure and will only be used for 
          setting up your virtual office subscription and for communication regarding your account.
        </p>
      </div>
    </div>
  );
};

export default WizardContactInfo;
