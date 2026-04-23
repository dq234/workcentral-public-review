// @ts-nocheck
/**
 * Access Debugging Component for WorkCentral
 * 
 * SECURITY: Shows DB-driven entitlements for debugging.
 * No email-domain logic in production code paths.
 */

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { computeEffectiveEntitlements } from '@/lib/entitlements/effectiveEntitlements';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, User, Shield, Key, AlertTriangle } from 'lucide-react';

export const AccessDebugger: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { 
    entitlements,
    loading: entitlementsLoading,
    appRole,
    isSuperAdmin,
    isExecutive,
    canAccessPortal,
    canAccessDepartment,
    allowedPortals,
    allowedDepartments,
    internalTeamRole,
  } = useStaffEntitlements();

  const effectiveEntitlements = React.useMemo(
    () => computeEffectiveEntitlements(entitlements),
    [entitlements]
  );

  const [debugInfo, setDebugInfo] = React.useState<any>(null);

  React.useEffect(() => {
    if (!authLoading && !entitlementsLoading && user) {
      // SECURITY: Debug info from DB entitlements ONLY
      // No email domain checks
      setDebugInfo({
        userId: user.id,
        userEmail: user.email,
        // DB-driven entitlements
        appRole,
        internalTeamRole,
        isSuperAdmin,
        isExecutive,
        allowedPortals,
        allowedDepartments,
        roleChecks: {
          isSuperAdmin,
          isAdmin: appRole === 'admin',
          isManager: appRole === 'manager',
          isStaff: appRole === 'staff',
          isReception: appRole === 'reception',
          hasInternalAccess: canAccessPortal('/internal'),
        },
        portalAccess: {
          superAdmin: canAccessPortal('/super-admin'),
          admin: canAccessPortal('/admin'),
          internal: canAccessPortal('/internal'),
          app: canAccessPortal('/app'),
        },
      });
    }
  }, [user, appRole, authLoading, entitlementsLoading, isSuperAdmin, isExecutive, canAccessPortal, allowedPortals, allowedDepartments, internalTeamRole]);

  if (authLoading || entitlementsLoading) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>Loading access information...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-4">
        <Card className="border-red-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 text-red-600">
              <XCircle className="w-5 h-5" />
              <span>No user authenticated</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            WorkCentral Access Debugger
          </CardTitle>
          <CardDescription>
            Debug information for DB-driven access permissions (no email-domain logic)
          </CardDescription>
        </CardHeader>
      </Card>

      {/* User Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="w-5 h-5 mr-2" />
            User Information (DB Entitlements)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="font-medium">User ID:</span>
              <p className="text-sm text-gray-600">{debugInfo?.userId}</p>
            </div>
            <div>
              <span className="font-medium">Email:</span>
              <p className="text-sm text-gray-600">{debugInfo?.userEmail}</p>
            </div>
            <div>
              <span className="font-medium">App Role (from DB):</span>
              <Badge variant="outline">
                {debugInfo?.appRole || 'No role assigned'}
              </Badge>
            </div>
            <div>
              <span className="font-medium">Internal Team Role:</span>
              <Badge variant="outline">
                {debugInfo?.internalTeamRole || 'None'}
              </Badge>
            </div>
            <div>
              <span className="font-medium">Is Super Admin:</span>
              <Badge variant={debugInfo?.isSuperAdmin ? 'default' : 'secondary'}>
                {debugInfo?.isSuperAdmin ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div>
              <span className="font-medium">Is Executive:</span>
              <Badge variant={debugInfo?.isExecutive ? 'default' : 'secondary'}>
                {debugInfo?.isExecutive ? 'Yes' : 'No'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Allowed Portals */}
      <Card>
        <CardHeader>
          <CardTitle>Allowed Portals (from DB)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {debugInfo?.allowedPortals?.length > 0 ? (
              debugInfo.allowedPortals.map((portal: string) => (
                <Badge key={portal} variant="default">{portal}</Badge>
              ))
            ) : (
              <Badge variant="secondary">No portals assigned</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Allowed Departments */}
      <Card>
        <CardHeader>
          <CardTitle>Allowed Departments (from DB)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {debugInfo?.allowedDepartments?.length > 0 ? (
              debugInfo.allowedDepartments.map((dept: string) => (
                <Badge key={dept} variant="default">{dept}</Badge>
              ))
            ) : (
              <Badge variant="secondary">No departments assigned</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Portal Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Key className="w-5 h-5 mr-2" />
            Portal Access Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {debugInfo?.portalAccess && Object.entries(debugInfo.portalAccess).map(([portal, hasAccess]: [string, any]) => (
              <div key={portal} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium capitalize">{portal}</span>
                {hasAccess ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/kiosk'}
            >
              Test Kiosk Access
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/internal/reception/manage'}
            >
              Test Reception Access
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/internal'}
            >
              Test Internal Access
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.reload()}
            >
              Refresh Debug Info
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {debugInfo && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!debugInfo.roleChecks?.hasInternalAccess && (
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-800">Limited Access Detected</p>
                  <p className="text-sm text-blue-700">
                    You need an appropriate role in user_roles table (admin, manager, staff, reception) for internal access.
                  </p>
                </div>
              </div>
            )}
            
            {debugInfo.roleChecks?.hasInternalAccess && (
              <div className="flex items-start space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">Internal Access Granted</p>
                  <p className="text-sm text-green-700">
                    You have proper internal portal access via DB entitlements.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AccessDebugger;
