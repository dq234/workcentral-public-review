import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Mail, 
  Building,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Upload
} from 'lucide-react';
import { useStaffInvitations } from '@/hooks/staff/useStaffInvitations';
import { useWorkCentralStaff } from '@/hooks/useWorkCentralStaff';
import { toast } from 'sonner';
import StaffOnboardingProductionTest from './StaffOnboardingProductionTest';
import { TokenDebugger } from '../debug/TokenDebugger';
import BulkImportWizard from '../bulk/BulkImportWizard';
import StaffBulkInvitationWizard from './StaffBulkInvitationWizard';
import ManualStaffCreation from './ManualStaffCreation';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member';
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

const ProductionStaffOnboarding: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'invite' | 'bulk' | 'pending' | 'team' | 'test' | 'manual'>('bulk');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { 
    sendInvitation, 
    invitations, 
    pendingInvitations, 
    expiredInvitations,
    resendInvitation,
    cancelInvitation,
    isLoading: invitationsLoading 
  } = useStaffInvitations();
  
  const { data: workCentralStaff, isLoading: staffLoading } = useWorkCentralStaff();
  
  const [formData, setFormData] = useState<StaffInvitationData>({
    email: '',
    firstName: '',
    lastName: '',
    position: '',
    department: '',
    startDate: '',
    appRole: 'manager'
  });

  const internalTeams = [
    { value: 'sales_team', label: 'Sales Team' },
    { value: 'support_team', label: 'Customer Support' },
    { value: 'finance_team', label: 'Finance Team' },
    { value: 'hr_team', label: 'HR Team' },
    { value: 'legal_team', label: 'Legal Team' },
    { value: 'executive_team', label: 'Executive Team' }
  ];

  const departments = [
    'Sales', 'Customer Support', 'Finance', 'Human Resources', 
    'Legal', 'Executive', 'Engineering', 'Marketing', 'Operations'
  ];

  const appRoles = [
    { value: 'manager', label: 'Manager' },
    { value: 'admin', label: 'Admin' },
    { value: 'super_admin', label: 'Super Admin' }
  ];

  const updateFormData = (field: keyof StaffInvitationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.firstName || !formData.lastName || 
        !formData.position || !formData.department || !formData.startDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendInvitation.mutateAsync(formData);
      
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
      
      toast.success('Staff invitation sent successfully! 🎉');
      setActiveTab('pending');
      
    } catch (error) {
      console.error('Error sending invitation:', error);
      toast.error('Failed to send invitation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async (invitationId: string) => {
    try {
      await resendInvitation.mutateAsync(invitationId);
      toast.success('Invitation resent successfully!');
    } catch (error) {
      toast.error('Failed to resend invitation');
    }
  };

  const handleCancel = async (invitationId: string) => {
    try {
      await cancelInvitation.mutateAsync(invitationId);
      toast.success('Invitation cancelled successfully!');
    } catch (error) {
      toast.error('Failed to cancel invitation');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">WorkCentral Staff Onboarding</h1>
          <p className="text-muted-foreground">Complete staff onboarding system with bulk import and automated invitations</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="text-sm bg-green-600">
            🚀 Production Ready
          </Badge>
          <Badge variant="outline" className="text-sm">
            Auto-Invitations Enabled
          </Badge>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        <Button
          variant={activeTab === 'bulk' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('bulk')}
          className="flex items-center"
        >
          <Upload className="h-4 w-4 mr-2" />
          Bulk Import
          <Badge variant="default" className="ml-2 text-xs bg-blue-600">Recommended</Badge>
        </Button>
        <Button
          variant={activeTab === 'invite' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('invite')}
          className="flex items-center"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Individual Invite
        </Button>
        <Button
          variant={activeTab === 'pending' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('pending')}
          className="flex items-center"
        >
          <Clock className="h-4 w-4 mr-2" />
          Pending ({pendingInvitations.length})
        </Button>
        <Button
          variant={activeTab === 'manual' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('manual')}
          className="flex items-center"
        >
          <Shield className="h-4 w-4 mr-2" />
          Manual Creation
        </Button>
        <Button
          variant={activeTab === 'team' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('team')}
          className="flex items-center"
        >
          <Users className="h-4 w-4 mr-2" />
          Current Team ({workCentralStaff?.length || 0})
        </Button>
        <Button
          variant={activeTab === 'test' ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('test')}
          className="flex items-center"
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Production Test
        </Button>
      </div>

      {/* Content */}
      {activeTab === 'bulk' && (
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Users className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{workCentralStaff?.length || 0}</p>
                    <p className="text-sm text-muted-foreground">Current Team</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold">{pendingInvitations.length}</p>
                    <p className="text-sm text-muted-foreground">Pending Invites</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">
                      {invitations.filter(inv => inv.status === 'accepted').length}
                    </p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bulk Invitation Wizard */}
          <StaffBulkInvitationWizard />
        </div>
      )}

      {activeTab === 'invite' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UserPlus className="h-5 w-5 mr-2" />
              Invite New Staff Member
            </CardTitle>
            <CardDescription>
              Send a comprehensive staff invitation for WorkCentral team members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => updateFormData('firstName', e.target.value)}
                    placeholder="John"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => updateFormData('lastName', e.target.value)}
                    placeholder="Doe"
                    required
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
                  required
                />
              </div>

              {/* Position Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="position">Position *</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => updateFormData('position', e.target.value)}
                    placeholder="Customer Success Manager"
                    required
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
                    required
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

              {/* System Access */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="appRole">Access Level *</Label>
                  <Select value={formData.appRole} onValueChange={(value) => updateFormData('appRole', value as AppRole)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      {appRoles.map(role => (
                        <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="internalTeamRole">Internal Team</Label>
                  <Select value={formData.internalTeamRole || ''} onValueChange={(value) => updateFormData('internalTeamRole', value as InternalTeamRole)}>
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

              {/* Additional Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="managerEmail">Manager Email</Label>
                  <Input
                    id="managerEmail"
                    type="email"
                    value={formData.managerEmail || ''}
                    onChange={(e) => updateFormData('managerEmail', e.target.value)}
                    placeholder="manager@workcentral.io"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone || ''}
                    onChange={(e) => updateFormData('phone', e.target.value)}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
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
      )}

      {activeTab === 'pending' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Pending Invitations
            </CardTitle>
            <CardDescription>
              Manage pending staff invitations and track their status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {invitationsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2">Loading invitations...</p>
              </div>
            ) : pendingInvitations.length === 0 ? (
              <div className="text-center py-8">
                <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No pending invitations</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingInvitations.map((invitation) => {
                  const isExpired = new Date(invitation.expires_at) < new Date();
                  return (
                    <div key={invitation.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium">{invitation.first_name} {invitation.last_name}</h3>
                            {isExpired && (
                              <Badge variant="destructive" className="text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Expired
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{invitation.email}</p>
                          <p className="text-sm">{invitation.position} • {invitation.department}</p>
                          <p className="text-xs text-muted-foreground">
                            Sent: {new Date(invitation.created_at).toLocaleDateString()} • 
                            Expires: {new Date(invitation.expires_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResend(invitation.id)}
                            disabled={resendInvitation.isPending}
                          >
                            Resend
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCancel(invitation.id)}
                            disabled={cancelInvitation.isPending}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'team' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Current WorkCentral Team
            </CardTitle>
            <CardDescription>
              View all active WorkCentral staff members and their roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            {staffLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2">Loading team members...</p>
              </div>
            ) : !workCentralStaff || workCentralStaff.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No team members found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {workCentralStaff.map((member) => (
                  <div key={member.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium">{member.first_name} {member.last_name}</h3>
                          <Badge variant="secondary">{member.role}</Badge>
                          {member.internal_team_role && (
                            <Badge variant="outline">{member.internal_team_role.replace('_', ' ')}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                        <p className="text-sm">{member.department}</p>
                        <p className="text-xs text-muted-foreground">
                          Joined: {new Date(member.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          {member.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'manual' && (
        <ManualStaffCreation />
      )}

      {activeTab === 'test' && (
        <div className="space-y-6">
          <StaffOnboardingProductionTest />
          <TokenDebugger />
        </div>
      )}
    </div>
  );
};

export default ProductionStaffOnboarding;