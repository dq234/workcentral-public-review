import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, Building2, ArrowLeft, ArrowRight, MapPin, Clock, Users, CreditCard } from 'lucide-react';
import { WorkspaceResource, SERVICE_CATEGORY_LABELS, SERVICE_CATEGORY_ICONS, ServiceCategory } from '@/hooks/useWorkspaceResources';
import { WorkspaceLocation } from '@/types/location';
import { SelectedAddon, DurationInfo } from './ResourceBookingWizard';
import { motion } from 'framer-motion';
import { ResourceVisualSummary } from './ResourceVisualSummary';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
}

interface ResourceBookingCustomerFormProps {
  location: WorkspaceLocation;
  resource: WorkspaceResource;
  addons: SelectedAddon[];
  attendees: number;
  durationInfo: DurationInfo;
  totalAmount: number;
  customerInfo: CustomerInfo;
  onCustomerInfoChange: (info: CustomerInfo) => void;
  onBack: () => void;
  onProceedToPayment: () => void;
  isProcessing?: boolean;
}

export const ResourceBookingCustomerForm: React.FC<ResourceBookingCustomerFormProps> = ({
  location,
  resource,
  addons,
  attendees,
  durationInfo,
  totalAmount,
  customerInfo,
  onCustomerInfoChange,
  onBack,
  onProceedToPayment,
  isProcessing = false
}) => {
  const handleChange = (field: keyof CustomerInfo, value: string) => {
    onCustomerInfoChange({ ...customerInfo, [field]: value });
  };

  const isFormValid = () => {
    return (
      customerInfo.firstName.trim() !== '' &&
      customerInfo.lastName.trim() !== '' &&
      customerInfo.email.trim() !== '' &&
      customerInfo.phone.trim() !== '' &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)
    );
  };

  const getDurationLabel = () => {
    const typeLabels: Record<string, string> = {
      'hourly': 'hour',
      'daily': 'day',
      'monthly': 'month',
      'quarterly': 'quarter (3 months)',
      'yearly': 'year'
    };
    const label = typeLabels[durationInfo.type] || durationInfo.type;
    return durationInfo.value === 1 ? label : `${label}s`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="outline" onClick={onBack} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Add-ons
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Badge variant="secondary" className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {location.name}
          </Badge>
          <Badge variant="secondary">
            {SERVICE_CATEGORY_ICONS[resource.service_category as ServiceCategory]} {SERVICE_CATEGORY_LABELS[resource.service_category as ServiceCategory]}
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Building2 className="h-3 w-3" />
            {resource.name}
          </Badge>
        </div>
        <h1 className="text-3xl font-bold mb-2">Your Details</h1>
        <p className="text-muted-foreground">
          Enter your contact information to complete the booking
        </p>
      </motion.div>

      <div className="max-w-5xl mx-auto grid gap-6 lg:grid-cols-5">
        {/* Customer Form - Takes more space */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    placeholder="John"
                    value={customerInfo.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    placeholder="Doe"
                    value={customerInfo.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={customerInfo.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+234 801 234 5678"
                  value={customerInfo.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Company (Optional)
                </Label>
                <Input
                  id="company"
                  placeholder="Your Company Ltd"
                  value={customerInfo.company || ''}
                  onChange={(e) => handleChange('company', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Special Requests (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special requirements or notes..."
                  value={customerInfo.notes || ''}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Visual Summary Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Visual Summary Card */}
          <ResourceVisualSummary
            location={location}
            resource={resource}
            addons={addons}
            attendees={attendees}
            durationInfo={durationInfo}
          />

          {/* Total & CTA — hidden on mobile (shown in sticky bar below) */}
          <div className="hidden lg:block space-y-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">
                    ₦{totalAmount.toLocaleString()}
                  </span>
                </div>
                {(durationInfo.type === 'quarterly' || durationInfo.type === 'yearly') && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Includes {durationInfo.type === 'quarterly' ? '5%' : '10%'} discount
                  </p>
                )}
              </CardContent>
            </Card>

            <Button 
              className="w-full" 
              size="lg"
              onClick={onProceedToPayment}
              disabled={!isFormValid() || isProcessing}
            >
              {isProcessing ? (
                <>Processing...</>
              ) : (
                <>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Proceed to Payment
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              🔒 Your information is secure and will only be used for this booking
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t shadow-[0_-4px_20px_-4px_hsl(var(--foreground)/0.1)] p-3 lg:hidden safe-area-bottom">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-lg font-bold text-primary leading-tight">₦{totalAmount.toLocaleString()}</p>
          </div>
          <Button 
            className="flex-1" 
            size="lg"
            onClick={onProceedToPayment}
            disabled={!isFormValid() || isProcessing}
          >
            {isProcessing ? (
              <>Processing...</>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay Now
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
