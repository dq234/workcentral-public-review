
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Building, 
  User, 
  Mail, 
  Phone, 
  Clock, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { LocationSelector } from '@/components/reception/LocationSelector';
import { CompanySelector } from '@/components/reception/CompanySelector';
import { HostSelector } from '@/components/reception/HostSelector';
import { LocationStatsCard } from '@/components/reception/LocationStatsCard';
import { useMultiTenantVisitor } from '@/hooks/useMultiTenantVisitor';

interface VisitorFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  visitorType: 'business' | 'interview' | 'delivery' | 'service_provider' | 'vip';
  purposeOfVisit: string;
  locationId: string;
  workspaceId: string;
  hostName: string;
  hostId: string;
}

export const ReceptionKiosk: React.FC = () => {
  const { toast } = useToast();
  const { createVisitor, isSubmitting } = useMultiTenantVisitor();
  
  const [formData, setFormData] = useState<VisitorFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    visitorType: 'business',
    purposeOfVisit: '',
    locationId: '',
    workspaceId: '',
    hostName: '',
    hostId: ''
  });

  const [showCustomHostInput, setShowCustomHostInput] = useState(false);

  const handleInputChange = (field: keyof VisitorFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLocationChange = (locationId: string) => {
    handleInputChange('locationId', locationId);
  };

  const handleCompanyChange = (workspaceId: string) => {
    handleInputChange('workspaceId', workspaceId);
    // Reset host selection when company changes
    handleInputChange('hostId', '');
    handleInputChange('hostName', '');
    setShowCustomHostInput(false);
  };

  const handleHostChange = (hostId: string) => {
    handleInputChange('hostId', hostId);
    setShowCustomHostInput(hostId === 'custom');
  };

  const handleHostNameChange = (hostName: string) => {
    handleInputChange('hostName', hostName);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.locationId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    try {
      await createVisitor({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        company: formData.company,
        visitorType: formData.visitorType,
        locationId: formData.locationId,
        workspaceId: formData.workspaceId,
        hostName: formData.hostName,
        hostId: formData.hostId !== 'custom' ? formData.hostId : undefined,
        purposeOfVisit: formData.purposeOfVisit
      });

      // Reset form after successful submission
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: '',
        visitorType: 'business',
        purposeOfVisit: '',
        locationId: formData.locationId, // Keep location selected
        workspaceId: '',
        hostName: '',
        hostId: ''
      });
      setShowCustomHostInput(false);

    } catch (error) {
      console.error('Failed to create visitor:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      visitorType: 'business',
      purposeOfVisit: '',
      locationId: '',
      workspaceId: '',
      hostName: '',
      hostId: ''
    });
    setShowCustomHostInput(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">Welcome to WorkCentral</h1>
          <p className="text-xl text-gray-600">Multi-Tenant Visitor Management System</p>
          <div className="flex items-center justify-center space-x-2 text-green-600">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Phase 2: Multi-Client Support Active</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Check-in Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-xl border-0">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-6 w-6" />
                  <span>Visitor Check-In</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Location Selection */}
                  <LocationSelector
                    selectedLocationId={formData.locationId}
                    onLocationChange={handleLocationChange}
                  />

                  {/* Company/Client Selection */}
                  <CompanySelector
                    selectedCompanyId={formData.workspaceId}
                    onCompanyChange={handleCompanyChange}
                    showDetails={!!formData.workspaceId}
                  />

                  {/* Host Selection */}
                  <HostSelector
                    selectedCompanyId={formData.workspaceId}
                    selectedHostId={formData.hostId}
                    onHostChange={handleHostChange}
                    onHostNameChange={handleHostNameChange}
                    showDetails={!!formData.hostId && formData.hostId !== 'custom'}
                  />

                  {/* Custom Host Input */}
                  {showCustomHostInput && (
                    <div className="space-y-2">
                      <Label htmlFor="customHost">Host Name (Manual Entry)</Label>
                      <Input
                        id="customHost"
                        value={formData.hostName}
                        onChange={(e) => handleHostNameChange(e.target.value)}
                        placeholder="Enter the name of who you're here to see"
                        className="w-full"
                      />
                    </div>
                  )}

                  {/* Personal Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        placeholder="Your first name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        placeholder="Your last name"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="your.email@company.com"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="+234 800 000 0000"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company">Your Company/Organization</Label>
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => handleInputChange('company', e.target.value)}
                      placeholder="Your company name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="visitorType">Visitor Type</Label>
                    <Select value={formData.visitorType} onValueChange={(value: any) => handleInputChange('visitorType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select visitor type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business">Business Meeting</SelectItem>
                        <SelectItem value="interview">Interview</SelectItem>
                        <SelectItem value="delivery">Delivery</SelectItem>
                        <SelectItem value="service_provider">Service Provider</SelectItem>
                        <SelectItem value="vip">VIP Guest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="purpose">Purpose of Visit</Label>
                    <Textarea
                      id="purpose"
                      value={formData.purposeOfVisit}
                      onChange={(e) => handleInputChange('purposeOfVisit', e.target.value)}
                      placeholder="Brief description of your visit..."
                      rows={3}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 pt-4">
                    <Button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Checking In...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-5 w-5" />
                          <span>Check In</span>
                        </div>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetForm}
                      disabled={isSubmitting}
                    >
                      Reset Form
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Stats and Info */}
          <div className="space-y-6">
            {/* Location Stats */}
            {formData.locationId && (
              <LocationStatsCard
                locationId={formData.locationId}
                locationName="Selected Location"
              />
            )}

            {/* Current Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Current Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">System Status</span>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      Online
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Multi-Client Mode</span>
                    <Badge variant="default" className="bg-blue-100 text-blue-800">
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Current Time</span>
                    <span className="text-sm font-medium">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5" />
                  <span>Instructions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>1. Select your location</p>
                  <p>2. Choose the company you're visiting</p>
                  <p>3. Select your host (optional)</p>
                  <p>4. Fill in your personal details</p>
                  <p>5. Click "Check In" to complete</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
