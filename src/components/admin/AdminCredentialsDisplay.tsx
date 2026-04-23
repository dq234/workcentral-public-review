
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Crown, Shield, Mail, Phone, Calendar } from 'lucide-react';
import { useAdminCredentials } from '@/hooks/useAdminCredentials';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const AdminCredentialsDisplay: React.FC = () => {
  const { admins, workspaceOwners, loading, error, getSuperAdmin } = useAdminCredentials();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <LoadingSpinner />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Error: {error}</p>
        </CardContent>
      </Card>
    );
  }

  const superAdmin = getSuperAdmin();
  const allAdminUsers = [...workspaceOwners, ...admins];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4 text-yellow-600" />;
      case 'admin':
        return <Shield className="h-4 w-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'admin':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Super Admin Summary */}
      {superAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-600" />
              Super Administrator
            </CardTitle>
            <CardDescription>
              Primary administrator with highest privileges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {superAdmin.first_name?.[0]}{superAdmin.last_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">
                    {superAdmin.first_name} {superAdmin.last_name}
                  </h3>
                  <Badge className={getRoleBadgeColor(superAdmin.role)}>
                    {getRoleIcon(superAdmin.role)}
                    <span className="ml-1 capitalize">{superAdmin.role}</span>
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {superAdmin.email}
                  </div>
                  {superAdmin.phone_number && (
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {superAdmin.phone_number}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Admin Users */}
      <Card>
        <CardHeader>
          <CardTitle>All Administrator Accounts</CardTitle>
          <CardDescription>
            Complete list of users with administrative privileges
          </CardDescription>
        </CardHeader>
        <CardContent>
          {allAdminUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No administrators found</p>
          ) : (
            <div className="space-y-4">
              {allAdminUsers.map((admin) => (
                <div key={admin.id} className="flex items-center gap-4 p-3 border rounded-lg">
                  <Avatar>
                    <AvatarFallback>
                      {admin.first_name?.[0]}{admin.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">
                        {admin.first_name} {admin.last_name}
                      </h4>
                      <Badge className={getRoleBadgeColor(admin.role)}>
                        {getRoleIcon(admin.role)}
                        <span className="ml-1 capitalize">{admin.role}</span>
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {admin.email}
                      </div>
                      {admin.phone_number && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {admin.phone_number}
                        </div>
                      )}
                      {admin.created_at && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(admin.created_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCredentialsDisplay;
