import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

interface ContactInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
}

interface SummaryStepProps {
  contactInfo: ContactInfo;
  selectedSuite: any;
  termMonths: number;
  startDate: Date;
  totals: { deposit: number; rent: number; addons: number; total: number };
  onContactInfoChange: (info: ContactInfo) => void;
}

const SummaryStep: React.FC<SummaryStepProps> = ({
  contactInfo,
  selectedSuite,
  termMonths,
  startDate,
  totals,
  onContactInfoChange
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleChange = (field: keyof ContactInfo, value: string) => {
    onContactInfoChange({ ...contactInfo, [field]: value });
  };

  return (
    <div className="space-y-6">
      {/* Lease Summary */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Lease Summary
          </h4>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Suite</p>
              <p className="font-medium">{selectedSuite?.suite_number || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Location</p>
              <p className="font-medium">{selectedSuite?.location_name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Term</p>
              <p className="font-medium">{termMonths} months</p>
            </div>
            <div>
              <p className="text-muted-foreground">Start Date</p>
              <p className="font-medium">{format(startDate, 'PPP')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <div className="space-y-4">
        <h4 className="font-semibold">Contact Information</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              value={contactInfo.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="John"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input
              id="lastName"
              value={contactInfo.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="Doe"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={contactInfo.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              value={contactInfo.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+234..."
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={contactInfo.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              placeholder="Your Company Ltd"
            />
          </div>
        </div>
      </div>

      {/* Payment Summary */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Payment Due Today
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Security Deposit (1 month)</span>
              <span>{formatPrice(totals.deposit)}</span>
            </div>
            <div className="flex justify-between">
              <span>Rent ({termMonths} months)</span>
              <span>{formatPrice(totals.rent)}</span>
            </div>
            {totals.addons > 0 && (
              <div className="flex justify-between">
                <span>Add-ons</span>
                <span>{formatPrice(totals.addons)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(totals.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SummaryStep;
