import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CalendarIcon, Mail, UserPlus, Building, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

type AppRole = 'manager' | 'admin' | 'super_admin';
type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team';

interface StaffInvitationData {
  email: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  startDate: string;
  salary?: number;
  managerEmail?: string;
  phone?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  appRole: AppRole;
  internalTeamRole?: InternalTeamRole;
}

const StaffInvitationForm: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<StaffInvitationData>({
    email: '',
    firstName: '',
    lastName: '',
    position: '',
    department: '',
    startDate: '',
    appRole: 'manager'
  });

  const internalTeams: Array<{value: InternalTeamRole, label: string}> = [
    { value: 'sales_team', label: 'Sales Team' },
    { value: 'support_team', label: 'Customer Support' },
    { value: 'finance_team', label: 'Finance Team' },
    { value: 'hr_team', label: 'HR Team' },
    { value: 'legal_team', label: 'Legal Team' },
    { value: 'executive_team', label: 'Executive Team' }
  ];

  const appRoles: Array<{value: AppRole, label: string}> = [
    { value: 'manager', label: 'Manager' },
    { value: 'admin', label: 'Admin' },
    { value: 'super_admin', label: 'Super Admin' }
  ];

  const departments = [
    'Sales', 'Marketing', 'Engineering', 'Finance', 'Human Resources', 
    'Legal', 'Operations', 'Customer Support', 'Executive'
  ];

  const handleInputChange = (field: keyof StaffInvitationData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !activeWorkspace) {
      toast.error('Please ensure you are logged in and have an active workspace');
      return;
    }

    if (!formData.email || !formData.firstName || !formData.lastName || 
        !formData.position || !formData.department || !formData.startDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-staff-invitation', {
        body: {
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
          internalTeamRole: formData.internalTeamRole,
          workspaceId: activeWorkspace.id,
          invitedBy: user.id
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast.success('Staff invitation sent successfully!');
        // Reset form
        setFormData({
          email: '',
          firstName: '',
          lastName: '',
          position: '',
          department: '',
          startDate: '',
          appRole: 'manager'
        });
      } else {
        throw new Error(data?.error || 'Failed to send invitation');
      }

    } catch (error) {
      console.error('Error sending staff invitation:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to send staff invitation');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <UserPlus className="h-5 w-5 mr-2" />
          Invite New Staff Member
        </CardTitle>
        <CardDescription>
          Send a comprehensive staff invitation that collects all necessary HR information and creates their employee profile automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                placeholder="John"
                required
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email Address *</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="john.doe@company.com"
                className="pl-10"
                required
              />
            </div>
          </div>

          {/* Position Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="position">Position *</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                placeholder="Senior Software Engineer"
                required
              />
            </div>
            <div>
              <Label htmlFor="department">Department *</Label>
              <Select 
                value={formData.department} 
                onValueChange={(value) => handleInputChange('department', value)}
              >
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

          {/* Employment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date *</Label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="salary">Salary (Optional)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="salary"
                  type="number"
                  value={formData.salary || ''}
                  onChange={(e) => handleInputChange('salary', parseFloat(e.target.value) || 0)}
                  placeholder="80000"
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="managerEmail">Manager Email (Optional)</Label>
            <Input
              id="managerEmail"
              type="email"
              value={formData.managerEmail || ''}
              onChange={(e) => handleInputChange('managerEmail', e.target.value)}
              placeholder="manager@company.com"
            />
          </div>

          {/* Role Assignment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="appRole">App Role</Label>
              <Select 
                value={formData.appRole} 
                onValueChange={(value) => handleInputChange('appRole', value as AppRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select app role" />
                </SelectTrigger>
                <SelectContent>
                  {appRoles.map(role => (
                    <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="internalTeamRole">Internal Team (Optional)</Label>
              <Select 
                value={formData.internalTeamRole || ''} 
                onValueChange={(value) => handleInputChange('internalTeamRole', value as InternalTeamRole)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select team" />
                </SelectTrigger>
                <SelectContent>
                  {internalTeams.map(team => (
                    <SelectItem key={team.value} value={team.value}>{team.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone (Optional)</Label>
              <Input
                id="phone"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div>
              <Label htmlFor="emergencyContactName">Emergency Contact Name (Optional)</Label>
              <Input
                id="emergencyContactName"
                value={formData.emergencyContactName || ''}
                onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
                placeholder="Jane Doe"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="emergencyContactPhone">Emergency Contact Phone (Optional)</Label>
              <Input
                id="emergencyContactPhone"
                value={formData.emergencyContactPhone || ''}
                onChange={(e) => handleInputChange('emergencyContactPhone', e.target.value)}
                placeholder="+1 (555) 987-6543"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Address (Optional)</Label>
            <Textarea
              id="address"
              value={formData.address || ''}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="123 Main St, City, State, ZIP"
              rows={3}
            />
          </div>

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="min-w-[120px]"
            >
              {isSubmitting ? 'Sending...' : 'Send Invitation'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default StaffInvitationForm;