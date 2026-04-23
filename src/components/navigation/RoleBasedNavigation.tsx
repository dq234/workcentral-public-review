
import React from 'react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, User, Settings } from 'lucide-react';

const RoleBasedNavigation: React.FC = () => {
  const { currentUserRole, isSuperAdmin, isAdmin, loading, refreshRole, clearCache } = useUnifiedRoleAccess();
  const navigate = useNavigate();
  const location = useLocation();

  console.log('🚀 RoleBasedNavigation render:', {
    currentUserRole,
    isSuperAdmin: isSuperAdmin(),
    isAdmin: isAdmin(),
    loading,
    currentPath: location.pathname
  });

  if (loading) {
    return (
      <div className="flex gap-2 p-4 bg-muted/30 rounded-lg">
        <div className="animate-pulse">Loading navigation...</div>
        <Button variant="outline" size="sm" onClick={refreshRole}>
          Refresh Role
        </Button>
        <Button variant="ghost" size="sm" onClick={clearCache}>
          Clear Cache
        </Button>
      </div>
    );
  }

  const navigateToPortal = (path: string) => {
    console.log('🎯 Navigating to:', path, 'from:', location.pathname);
    if (location.pathname !== path) {
      navigate(path);
    }
  };

  const isCurrentPath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <div className="flex gap-2 p-4 bg-muted/30 rounded-lg">
      <div className="text-sm text-muted-foreground mr-2">
        Role: {currentUserRole || 'Loading...'}
      </div>
      
      <Button
        variant={isCurrentPath('/app') ? 'default' : 'outline'}
        size="sm"
        onClick={() => navigateToPortal('/app/dashboard')}
        className="flex items-center gap-2"
      >
        <User className="h-4 w-4" />
        Dashboard
      </Button>

      {isAdmin() && (
        <Button
          variant={isCurrentPath('/app/admin') ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            console.log('🛡️ Admin button clicked, navigating to /admin/dashboard');
            navigateToPortal('/app/admin/dashboard');
          }}
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" />
          Admin
        </Button>
      )}

      {isSuperAdmin() && (
        <Button
          variant={isCurrentPath('/super-admin') ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            console.log('👑 Super Admin button clicked, navigating to /super-admin/dashboard');
            navigateToPortal('/super-admin/dashboard');
          }}
          className="flex items-center gap-2"
        >
          <Shield className="h-4 w-4" />
          Super Admin
        </Button>
      )}
      
      <Button variant="ghost" size="sm" onClick={refreshRole} title="Refresh Role">
        🔄
      </Button>
      
      <Button variant="ghost" size="sm" onClick={clearCache} title="Clear Cache">
        🗑️
      </Button>
    </div>
  );
};

export default RoleBasedNavigation;
