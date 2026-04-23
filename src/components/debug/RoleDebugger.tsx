import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Button } from '@/components/ui/button';

export const RoleDebugger: React.FC = () => {
  const { user } = useAuth();
  const { appRole, loading, refreshRole } = useUnifiedRoleAccess();

  if (!user) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-background border rounded-lg p-4 shadow-lg z-50">
      <div className="text-sm space-y-2">
        <div><strong>User:</strong> {user.email}</div>
        <div><strong>Role:</strong> {loading ? 'Loading...' : appRole || 'None'}</div>
        <div><strong>Path:</strong> {window.location.pathname}</div>
        <Button onClick={refreshRole} size="sm" variant="outline">
          Refresh Role
        </Button>
      </div>
    </div>
  );
};