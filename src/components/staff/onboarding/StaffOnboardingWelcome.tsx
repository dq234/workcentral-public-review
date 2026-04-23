import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Building, Mail, Phone, MapPin, User, Calendar, Users, Briefcase } from 'lucide-react';

interface StaffOnboardingWelcomeProps {
  invitation: any;
  onboardingData: any;
  updateOnboardingData: (key: string, value: any) => void;
  nextStep: () => void;
  user: any;
}

export const StaffOnboardingWelcome: React.FC<StaffOnboardingWelcomeProps> = ({
  invitation,
  onboardingData,
  updateOnboardingData,
  nextStep,
  user
}) => {
  const handlePersonalInfoChange = (field: string, value: string) => {
    updateOnboardingData('personalInfo', {
      ...onboardingData.personalInfo,
      [field]: value
    });
  };

  const personalInfo = onboardingData.personalInfo || {
    phone: invitation.phone || '',
    address: invitation.address || '',
    emergency_contact_name: invitation.emergency_contact_name || '',
    emergency_contact_phone: invitation.emergency_contact_phone || ''
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Step 1 of 4</span>
            <span>Welcome & Profile Setup</span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full">
            <div className="bg-primary h-2 rounded-full" style={{ width: '25%' }}></div>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome to WorkCentral!</h1>
          <p className="text-xl text-muted-foreground">
            Let's get you set up, {invitation.first_name}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Position Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2" />
                Your Role at WorkCentral
              </CardTitle>
              <CardDescription>
                Here's what we have on file for your position
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Position</Label>
                  <p className="font-medium">{invitation.position}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Department</Label>
                  <p className="font-medium">{invitation.department}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                  <p className="font-medium flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(invitation.start_date).toLocaleDateString()}
                  </p>
                </div>
                {invitation.manager_email && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Manager</Label>
                    <p className="font-medium flex items-center">
                      <Users className="h-4 w-4 mr-2" />
                      {invitation.manager_email}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Badge variant="outline">{invitation.app_role}</Badge>
                {invitation.internal_team_role && (
                  <Badge variant="secondary">
                    {invitation.internal_team_role.replace('_', ' ').replace('team', '')}
                  </Badge>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                <p className="font-medium flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  {invitation.email}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Complete Your Profile
              </CardTitle>
              <CardDescription>
                Help us complete your employee record
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={personalInfo.phone}
                      onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Textarea
                      id="address"
                      value={personalInfo.address}
                      onChange={(e) => handlePersonalInfoChange('address', e.target.value)}
                      placeholder="123 Main St, City, State, ZIP"
                      className="pl-10"
                      rows={3}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="emergency_contact_name">Emergency Contact Name</Label>
                  <Input
                    id="emergency_contact_name"
                    value={personalInfo.emergency_contact_name}
                    onChange={(e) => handlePersonalInfoChange('emergency_contact_name', e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>

                <div>
                  <Label htmlFor="emergency_contact_phone">Emergency Contact Phone</Label>
                  <Input
                    id="emergency_contact_phone"
                    value={personalInfo.emergency_contact_phone}
                    onChange={(e) => handlePersonalInfoChange('emergency_contact_phone', e.target.value)}
                    placeholder="+1 (555) 987-6543"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Authentication Status */}
        {!user && (
          <Card className="mt-8 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-orange-800 mb-3">
                  You need to sign in to continue with onboarding
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = `/auth?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
                >
                  Sign In to Continue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end mt-8">
          <Button 
            onClick={nextStep}
            disabled={!user}
            className="min-w-[150px]"
          >
            Continue Setup
          </Button>
        </div>
      </div>
    </div>
  );
};