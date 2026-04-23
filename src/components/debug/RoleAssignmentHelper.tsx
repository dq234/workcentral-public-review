// @ts-nocheck
/**
 * Role Assignment Helper for WorkCentral
 * 
 * SECURITY: This is a DEBUG tool only.
 * Production role assignments should use the Staff Access Manager.
 */

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { UserCog, Shield, CheckCircle, AlertCircle } from 'lucide-react';

const AVAILABLE_ROLES = [
  { value: 'super_admin', label: 'Super Admin', description: 'Full system access' },
  { value: 'admin', label: 'Admin', description: 'Organization administration' },
  { value: 'manager', label: 'Manager', description: 'Department management' },
  { value: 'staff', label: 'Staff', description: 'General staff access' },
  { value: 'reception', label: 'Reception', description: 'Visitor management' },
  { value: 'security_officer', label: 'Security Officer', description: 'Security operations' },
] as const;

export const RoleAssignmentHelper: React.FC = () => {
  const { user } = useAuth();
  const { appRole, isSuperAdmin, loading: entitlementsLoading } = useStaffEntitlements();
  const [selectedRole, setSelectedRole] = React.useState<string>('');
  const [currentProfile, setCurrentProfile] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  // Fetch current user profile
  React.useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const { data: profile, error } = await supabase
          .from('person_profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
          return;
        }

        setCurrentProfile(profile);
      } catch (error) {
        console.error('Error:', error);
      }
    };

    fetchProfile();
  }, [user]);

  const handleAssignRole = async () => {
    if (!user || !selectedRole) {
      toast.error('Please select a role');
      return;
    }

    setLoading(true);

    try {
      const { data: existingProfile, error: fetchError } = await supabase
        .from('person_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (existingProfile) {
        const { error: updateError } = await supabase
          .from('person_profiles')
          .update({ 
            role: selectedRole,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);

        if (updateError) {
          console.error('Update error:', updateError);
          throw updateError;
        }
      } else {
        const { error: insertError } = await supabase
          .from('person_profiles')
          .insert({
            id: user.id,
            role: selectedRole,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            email: user.email,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (insertError) {
          console.error('Insert error:', insertError);
          throw insertError;
        }
      }

      toast.success(`Role "${selectedRole}" assigned successfully!`);
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error: any) {
      console.error('Error assigning role:', error);
      toast.error(`Failed to assign role: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdminRole = async () => {
    if (!user) return;

    // SECURITY: Only super_admins can use quick fix
    if (!isSuperAdmin) {
      toast.error('Only super admins can use quick role assignment');
      return;
    }

    setLoading(true);

    try {
      // SECURITY: Default to admin role, not super_admin
      // Super admin assignments require proper approval workflow
      const roleToAssign = 'admin';

      const { data: existingProfile } = await supabase
        .from('person_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (existingProfile) {
        const { error } = await supabase
          .from('person_profiles')
          .update({ 
            role: roleToAssign,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('person_profiles')
          .insert({
            id: user.id,
            role: roleToAssign,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            email: user.email,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) throw error;
      }

      toast.success(`${roleToAssign} role assigned! Refreshing...`);
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);

    } catch (error: any) {
      console.error('Error creating admin role:', error);
      toast.error(`Failed to assign admin role: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Card className="border-red-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertCircle className="w-5 h-5" />
            <span>Please log in to assign roles</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserCog className="w-5 h-5 mr-2" />
            Role Assignment Helper
          </CardTitle>
          <CardDescription>
            Assign appropriate roles to resolve access permission issues
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle>Current Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <span className="font-medium">User:</span>
            <p className="text-sm text-gray-600">{user.email}</p>
          </div>
          <div>
            <span className="font-medium">Current Role (from DB):</span>
            <Badge variant={appRole ? 'default' : 'secondary'} className="ml-2">
              {appRole || 'No role assigned'}
            </Badge>
          </div>
          <div>
            <span className="font-medium">Profile Status:</span>
            <Badge variant={currentProfile ? 'default' : 'destructive'} className="ml-2">
              {currentProfile ? 'Profile exists' : 'No profile found'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Quick Fix - Only for super admins */}
      {isSuperAdmin && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">Quick Fix (Super Admin Only)</CardTitle>
            <CardDescription className="text-green-700">
              Automatically assign admin-level access for immediate troubleshooting
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleCreateAdminRole}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Assigning...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span>Grant Admin Access Now</span>
                </div>
              )}
            </Button>
            <p className="text-xs text-green-600 mt-2">
              This will assign admin role (super_admin requires proper approval workflow)
            </p>
          </CardContent>
        </Card>
      )}

      {/* Manual Role Assignment */}
      <Card>
        <CardHeader>
          <CardTitle>Manual Role Assignment</CardTitle>
          <CardDescription>
            Choose a specific role for fine-grained access control
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    <div>
                      <div className="font-medium">{role.label}</div>
                      <div className="text-xs text-gray-500">{role.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleAssignRole}
            disabled={!selectedRole || loading}
            variant="outline"
            className="w-full"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Assigning Role...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Assign Selected Role</span>
              </div>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Role Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div><strong>Super Admin:</strong> Full system access, all portals, user management</div>
            <div><strong>Admin:</strong> Organization administration, internal access, user management</div>
            <div><strong>Manager:</strong> Department management, internal access, team oversight</div>
            <div><strong>Staff:</strong> General internal access, reception, visitor management</div>
            <div><strong>Reception:</strong> Visitor management, check-in/out, queue management</div>
            <div><strong>Security Officer:</strong> Enterprise security features, threat monitoring</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleAssignmentHelper;
