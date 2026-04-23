import { useAuth } from '@/hooks/useAuth';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { SettingsCategory } from './useUnifiedSettings';

export interface SettingsPermission {
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export const useSettingsPermissions = (category: SettingsCategory) => {
  const { user } = useAuth();
  const { appRole } = useUnifiedRoleAccess();

  // Check permissions based on user role and category
  const checkPermission = (action: 'create' | 'read' | 'update' | 'delete'): boolean => {
    if (!user || !appRole) return false;

    // Super admin has all permissions
    if (appRole === 'super_admin') return true;

    // Admin has most permissions
    if (appRole === 'admin') {
      if (action === 'delete' && ['security', 'billing'].includes(category)) {
        return false; // Only super admin can delete critical settings
      }
      return true;
    }

    // Manager permissions
    if (appRole === 'manager') {
      if (['security', 'billing', 'hr'].includes(category)) {
        return action === 'read'; // Only read access to sensitive categories
      }
      return ['read', 'update', 'create'].includes(action);
    }

    // Member permissions - mostly personal settings
    if (appRole === 'member') {
      if (category === 'personal') {
        return ['read', 'update', 'create'].includes(action);
      }
      // Read-only access to workspace settings
      if (category === 'workspace') {
        return action === 'read';
      }
      return false;
    }

    // Trial users - very limited access
    if (appRole === 'trial') {
      return category === 'personal' && action === 'read';
    }

    return false;
  };

  const currentPermissions: SettingsPermission = {
    canCreate: checkPermission('create'),
    canRead: checkPermission('read'),
    canUpdate: checkPermission('update'),
    canDelete: checkPermission('delete'),
  };

  // Build all permissions for reference
  const permissions: Record<SettingsCategory, SettingsPermission> = {
    personal: {
      canCreate: !!user,
      canRead: !!user, 
      canUpdate: !!user,
      canDelete: appRole === 'super_admin',
    },
    workspace: {
      canCreate: ['super_admin', 'admin', 'manager'].includes(appRole || ''),
      canRead: !!user,
      canUpdate: ['super_admin', 'admin', 'manager'].includes(appRole || ''),
      canDelete: ['super_admin', 'admin'].includes(appRole || ''),
    },
    finance: currentPermissions,
    sales: currentPermissions,
    crm: currentPermissions,
    support: currentPermissions,
    hr: currentPermissions,
    legal: currentPermissions,
    marketing: currentPermissions,
    security: currentPermissions,
    integrations: currentPermissions,
    billing: currentPermissions,
    branding: currentPermissions,
  };

  return {
    permissions,
    isLoading: false,
    
    // Helper functions for current category
    canViewSettings: currentPermissions.canRead,
    canCreateSettings: currentPermissions.canCreate,
    canUpdateSettings: currentPermissions.canUpdate,
    canDeleteSettings: currentPermissions.canDelete,
  };
};