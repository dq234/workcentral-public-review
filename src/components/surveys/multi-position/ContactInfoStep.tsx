import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users } from 'lucide-react';
import { MultiPositionContactInfo } from './types';

interface ContactInfoStepProps {
  contactInfo: MultiPositionContactInfo;
  updateContactInfo: (field: keyof MultiPositionContactInfo, value: string) => void;
}

const ContactInfoStep: React.FC<ContactInfoStepProps> = ({
  contactInfo,
  updateContactInfo
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Contact Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="contactName">Full Name *</Label>
            <Input
              id="contactName"
              value={contactInfo.name}
              onChange={(e) => updateContactInfo('name', e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactTitle">Job Title *</Label>
            <Input
              id="contactTitle"
              value={contactInfo.title}
              onChange={(e) => updateContactInfo('title', e.target.value)}
              placeholder="Your job title"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="contactEmail">Email Address *</Label>
            <Input
              id="contactEmail"
              type="email"
              value={contactInfo.email}
              onChange={(e) => updateContactInfo('email', e.target.value)}
              placeholder="your.email@company.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactPhone">Phone Number</Label>
            <Input
              id="contactPhone"
              type="tel"
              value={contactInfo.phone}
              onChange={(e) => updateContactInfo('phone', e.target.value)}
              placeholder="+1 (555) 123-4567"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContactInfoStep;