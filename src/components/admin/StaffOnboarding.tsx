import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, UserPlus, Shield, CheckCircle, Mail, Calendar, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import StaffInvitationForm from '@/components/staff/StaffInvitationForm';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';
type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team';

interface StaffMember {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  internal_team_role?: string;
}

const StaffOnboarding: React.FC = () => {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<AppRole>('manager');
  const [selectedTeam, setSelectedTeam] = useState<InternalTeamRole | ''>('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [showInvitationForm, setShowInvitationForm] = useState(false);
  const [pendingInvitations, setPendingInvitations] = useState<any[]>([]);

  const internalTeams: Array<{value: InternalTeamRole, label: string, description: string}> = [
    { value: 'sales_team', label: 'Sales Team', description: 'Lead tracking and deal management' },
    { value: 'support_team', label: 'Customer Support', description: 'Ticket management and customer service' },
    { value: 'finance_team', label: 'Finance Team', description: 'Expense tracking and financial management' },
    { value: 'hr_team', label: 'HR Team', description: 'Employee management and recruitment' },
    { value: 'legal_team', label: 'Legal Team', description: 'Contract management and compliance' },
    { value: 'executive_team', label: 'Executive Team', description: 'Strategic planning and KPI tracking' }
  ];

  const baseRoles: Array<{value: AppRole, label: string}> = [
    { value: 'manager', label: 'Manager' },
    { value: 'admin', label: 'Admin' },
    { value: 'super_admin', label: 'Super Admin' }
  ];

  useEffect(() => {
    fetchStaffMembers();
    fetchPendingInvitations();
  }, []);

  const fetchStaffMembers = async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*')
        .eq('is_active', true);

      if (rolesError) throw rolesError;

      const staffWithRoles = profiles.map(profile => {
        const userRole = userRoles.find(role => role.user_id === profile.id);
        return {
          id: profile.id,
          email: profile.email,
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          role: userRole?.role || 'trial',
          internal_team_role: userRole?.internal_team_role
        };
      });

      setStaffMembers(staffWithRoles);
    } catch (error) {
      console.error('Error fetching staff members:', error);
      toast.error('Failed to load staff members');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingInvitations = async () => {
    try {
      const { data, error } = await supabase
        .from('staff_invitations')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPendingInvitations(data || []);
    } catch (error) {
      console.error('Error fetching pending invitations:', error);
      toast.error('Failed to load pending invitations');
    }
  };

  const handleAssignTeamRole = async () => {
    if (!newStaffEmail || !selectedTeam) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsAssigning(true);
    try {
      // Get user ID by email
      const { data: userData, error: userError } = await supabase.rpc('get_user_id_by_email', {
        email_address: newStaffEmail
      });

      if (userError || !userData) {
        toast.error('User not found. Please ensure they have registered first.');
        return;
      }

      // Assign team role
      const { error: assignError } = await supabase.rpc('assign_internal_team_role', {
        target_user_id: userData,
        team_role: selectedTeam,
        base_role: selectedRole
      });

      if (assignError) throw assignError;

      toast.success('Team role assigned successfully!');
      setNewStaffEmail('');
      setSelectedTeam('');
      setSelectedRole('manager');
      fetchStaffMembers();
      fetchPendingInvitations();

    } catch (error) {
      console.error('Error assigning team role:', error);
      toast.error('Failed to assign team role');
    } finally {
      setIsAssigning(false);
    }
  };

  const getTeamBadgeColor = (team: string) => {
    const colors: Record<string, string> = {
      'sales_team': 'bg-blue-100 text-blue-800',
      'support_team': 'bg-green-100 text-green-800',
      'finance_team': 'bg-yellow-100 text-yellow-800',
      'hr_team': 'bg-purple-100 text-purple-800',
      'legal_team': 'bg-red-100 text-red-800',
      'executive_team': 'bg-indigo-100 text-indigo-800'
    };
    return colors[team] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Users className="h-8 w-8 mx-auto mb-2 animate-spin" />
          <p>Loading staff members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center">
          <Shield className="h-6 w-6 mr-2" />
          Staff Onboarding & Team Management
        </h2>
        <p className="text-muted-foreground mt-1">
          Send invitations to new staff and manage team assignments with automatic HR integration
        </p>
      </div>

      <Tabs defaultValue="invite" className="space-y-6">
        <TabsList>
          <TabsTrigger value="invite" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Send Invitations
          </TabsTrigger>
          <TabsTrigger value="assign" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Assign Roles
          </TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending Invitations
            {pendingInvitations.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {pendingInvitations.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invite">
          <StaffInvitationForm />
        </TabsContent>

        <TabsContent value="assign">{/* Assign New Team Role */}

      {/* Assign New Team Role */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserPlus className="h-5 w-5 mr-2" />
            Assign Team Role
          </CardTitle>
          <CardDescription>
            Add staff members to internal teams. Staff must be registered first.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="staff-email">Staff Email</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="Enter staff member's email"
                value={newStaffEmail}
                onChange={(e) => setNewStaffEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="base-role">Base Role</Label>
              <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as AppRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select base role" />
                </SelectTrigger>
                <SelectContent>
                  {baseRoles.map(role => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="internal-team">Internal Team</Label>
              <Select value={selectedTeam} onValueChange={(value) => setSelectedTeam(value as InternalTeamRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select team" />
                </SelectTrigger>
                <SelectContent>
                  {internalTeams.map(team => (
                    <SelectItem key={team.value} value={team.value}>
                      {team.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button 
            onClick={handleAssignTeamRole}
            disabled={isAssigning || !newStaffEmail || !selectedTeam}
            className="w-full md:w-auto"
          >
            {isAssigning ? 'Assigning...' : 'Assign Team Role'}
          </Button>
        </CardContent>
      </Card>

      {/* Current Staff Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Current Staff Members
          </CardTitle>
          <CardDescription>
            View all registered staff and their assigned roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {staffMembers.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No staff members found
              </p>
            ) : (
              staffMembers.map(member => (
                <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium">
                      {member.first_name} {member.last_name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {member.email}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      {member.role}
                    </Badge>
                    {member.internal_team_role && (
                      <Badge className={getTeamBadgeColor(member.internal_team_role)}>
                        {internalTeams.find(t => t.value === member.internal_team_role)?.label}
                      </Badge>
                    )}
                    {member.role !== 'trial' && (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Pending Staff Invitations
              </CardTitle>
              <CardDescription>
                Track sent invitations and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingInvitations.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No pending invitations
                  </p>
                ) : (
                  pendingInvitations.map(invitation => (
                    <div key={invitation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">
                          {invitation.first_name} {invitation.last_name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {invitation.email} • {invitation.position} in {invitation.department}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Invited: {new Date(invitation.created_at).toLocaleDateString()}
                          {invitation.expires_at && (
                            <> • Expires: {new Date(invitation.expires_at).toLocaleDateString()}</>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                          Pending
                        </Badge>
                        {invitation.internal_team_role && (
                          <Badge className={getTeamBadgeColor(invitation.internal_team_role)}>
                            {internalTeams.find(t => t.value === invitation.internal_team_role)?.label}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Team Information */}
      <Card>
        <CardHeader>
          <CardTitle>Internal Teams Overview</CardTitle>
          <CardDescription>
            Overview of available internal teams and their responsibilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {internalTeams.map(team => (
              <div key={team.value} className="p-4 border rounded-lg">
                <div className="font-medium">{team.label}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {team.description}
                </div>
                <div className="mt-2">
                  <Badge className={getTeamBadgeColor(team.value)}>
                    {staffMembers.filter(m => m.internal_team_role === team.value).length} members
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffOnboarding;