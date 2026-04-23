import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Users, 
  UserPlus, 
  Shield, 
  CheckCircle, 
  Mail, 
  ArrowRight, 
  ArrowLeft,
  Briefcase,
  Building,
  MapPin,
  Phone,
  Calendar
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useStaffInvitations } from '@/hooks/staff/useStaffInvitations';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member';
type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team';

interface StaffOnboardingData {
  // Basic Info
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  
  // Position Details
  position: string;
  department: string;
  startDate: string;
  salary?: number;
  managerEmail?: string;
  
  // Address & Emergency
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  
  // System Access
  appRole: AppRole;
  internalTeamRole: InternalTeamRole;
  
  // Additional
  sendWelcomeEmail: boolean;
  createCalendarInvite: boolean;
}

const EnhancedStaffOnboardingWizard: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { sendInvitation } = useStaffInvitations();
  
  const [formData, setFormData] = useState<StaffOnboardingData>({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    position: '',
    department: '',
    startDate: '',
    salary: undefined,
    managerEmail: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    appRole: 'manager',
    internalTeamRole: 'support_team',
    sendWelcomeEmail: true,
    createCalendarInvite: true
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const internalTeams = [
    { value: 'sales_team', label: 'Sales Team', icon: '💼' },
    { value: 'support_team', label: 'Customer Support', icon: '🎧' },
    { value: 'finance_team', label: 'Finance Team', icon: '💰' },
    { value: 'hr_team', label: 'HR Team', icon: '👥' },
    { value: 'legal_team', label: 'Legal Team', icon: '⚖️' },
    { value: 'executive_team', label: 'Executive Team', icon: '🏢' }
  ];

  const departments = [
    'Sales', 'Customer Support', 'Finance', 'Human Resources', 
    'Legal', 'Executive', 'Engineering', 'Marketing', 'Operations'
  ];

  const baseRoles = [
    { value: 'manager', label: 'Manager', description: 'Standard management access' },
    { value: 'admin', label: 'Admin', description: 'Advanced administrative access' },
    { value: 'super_admin', label: 'Super Admin', description: 'Full system access' }
  ];

  const updateFormData = (field: keyof StaffOnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Enhanced submission with department-role mapping
      const departmentToTeamRole: Record<string, InternalTeamRole> = {
        'Sales': 'sales_team',
        'Customer Support': 'support_team', 
        'Finance': 'finance_team',
        'Human Resources': 'hr_team',
        'Legal': 'legal_team',
        'Executive': 'executive_team',
        'Engineering': 'support_team', // Default to support
        'Marketing': 'sales_team', // Map to sales team
        'Operations': 'support_team' // Default to support
      };

      // Auto-assign team role based on department if not explicitly set
      const teamRole = formData.internalTeamRole || departmentToTeamRole[formData.department] || 'support_team';

      await sendInvitation.mutateAsync({
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        position: formData.position,
        department: formData.department,
        startDate: formData.startDate,
        salary: formData.salary,
        managerEmail: formData.managerEmail,
        phone: formData.phone,
        address: formData.address,
        emergencyContactName: formData.emergencyContactName,
        emergencyContactPhone: formData.emergencyContactPhone,
        appRole: formData.appRole,
        internalTeamRole: teamRole
      });

      toast.success('Staff member invited successfully! 🎉', {
        description: `${formData.firstName} will be assigned to ${formData.department} department.`
      });
      
      // Reset form
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        position: '',
        department: '',
        startDate: '',
        salary: undefined,
        managerEmail: '',
        address: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        appRole: 'manager',
        internalTeamRole: 'support_team',
        sendWelcomeEmail: true,
        createCalendarInvite: true
      });
      setCurrentStep(1);
      
    } catch (error) {
      console.error('Error inviting staff:', error);
      toast.error('Failed to send invitation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.email && formData.firstName && formData.lastName;
      case 2:
        return formData.position && formData.department && formData.startDate;
      case 3:
        return true; // Optional fields
      case 4:
        return formData.appRole && formData.internalTeamRole;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <UserPlus className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-xl font-semibold">Basic Information</h3>
              <p className="text-muted-foreground">Let's start with the new team member's basic details</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => updateFormData('firstName', e.target.value)}
                  placeholder="John"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => updateFormData('lastName', e.target.value)}
                  placeholder="Doe"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="email">Work Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                placeholder="john.doe@workcentral.io"
              />
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => updateFormData('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Briefcase className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-xl font-semibold">Position Details</h3>
              <p className="text-muted-foreground">Define their role and responsibilities</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="position">Job Title *</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => updateFormData('position', e.target.value)}
                  placeholder="Customer Success Manager"
                />
              </div>
              <div>
                <Label htmlFor="department">Department *</Label>
                <Select value={formData.department} onValueChange={(value) => updateFormData('department', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => updateFormData('startDate', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="salary">Annual Salary</Label>
                <Input
                  id="salary"
                  type="number"
                  value={formData.salary || ''}
                  onChange={(e) => updateFormData('salary', e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="75000"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="managerEmail">Manager Email</Label>
              <Input
                id="managerEmail"
                type="email"
                value={formData.managerEmail}
                onChange={(e) => updateFormData('managerEmail', e.target.value)}
                placeholder="manager@workcentral.io"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <MapPin className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-xl font-semibold">Additional Details</h3>
              <p className="text-muted-foreground">Optional information for HR records</p>
            </div>
            
            <div>
              <Label htmlFor="address">Home Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => updateFormData('address', e.target.value)}
                placeholder="123 Main St, City, State 12345"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
                <Input
                  id="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={(e) => updateFormData('emergencyContactName', e.target.value)}
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
                <Input
                  id="emergencyContactPhone"
                  type="tel"
                  value={formData.emergencyContactPhone}
                  onChange={(e) => updateFormData('emergencyContactPhone', e.target.value)}
                  placeholder="+1 (555) 987-6543"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Shield className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-xl font-semibold">System Access & Team Assignment</h3>
              <p className="text-muted-foreground">Configure their access level and team</p>
            </div>
            
            <div>
              <Label>Access Level *</Label>
              <div className="grid grid-cols-1 gap-3 mt-2">
                {baseRoles.map(role => (
                  <Card 
                    key={role.value} 
                    className={`cursor-pointer transition-all ${
                      formData.appRole === role.value ? 'ring-2 ring-primary' : 'hover:shadow-md'
                    }`}
                    onClick={() => updateFormData('appRole', role.value)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="appRole"
                          value={role.value}
                          checked={formData.appRole === role.value}
                          onChange={() => updateFormData('appRole', role.value)}
                          className="text-primary"
                        />
                        <div>
                          <div className="font-medium">{role.label}</div>
                          <div className="text-sm text-muted-foreground">{role.description}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Internal Team *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {internalTeams.map(team => (
                  <Card 
                    key={team.value} 
                    className={`cursor-pointer transition-all ${
                      formData.internalTeamRole === team.value ? 'ring-2 ring-primary' : 'hover:shadow-md'
                    }`}
                    onClick={() => updateFormData('internalTeamRole', team.value)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{team.icon}</div>
                        <div>
                          <div className="font-medium">{team.label}</div>
                          <input
                            type="radio"
                            name="internalTeamRole"
                            value={team.value}
                            checked={formData.internalTeamRole === team.value}
                            onChange={() => updateFormData('internalTeamRole', team.value)}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sendWelcomeEmail"
                  checked={formData.sendWelcomeEmail}
                  onCheckedChange={(checked) => updateFormData('sendWelcomeEmail', checked)}
                />
                <Label htmlFor="sendWelcomeEmail">Send welcome email with login instructions</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="createCalendarInvite"
                  checked={formData.createCalendarInvite}
                  onCheckedChange={(checked) => updateFormData('createCalendarInvite', checked)}
                />
                <Label htmlFor="createCalendarInvite">Create calendar invite for first day</Label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center text-2xl">
              <Users className="h-6 w-6 mr-2" />
              Staff Onboarding Wizard
            </CardTitle>
            <CardDescription>
              Complete onboarding for new WorkCentral team members
            </CardDescription>
          </div>
          <Badge variant="outline">
            Step {currentStep} of {totalSteps}
          </Badge>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardHeader>

      <CardContent className="space-y-6">
        {renderStep()}

        <div className="flex justify-between pt-6 border-t">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          {currentStep === totalSteps ? (
            <Button
              onClick={handleSubmit}
              disabled={!isStepValid() || isSubmitting}
              className="flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Sending Invitation...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Send Invitation
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedStaffOnboardingWizard;