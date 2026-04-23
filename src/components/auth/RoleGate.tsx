import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield } from 'lucide-react';

interface RoleGateProps {
  children: React.ReactNode;
  requiredRole: 'super_admin' | 'admin' | 'manager' | 'member' | 'trial';
  fallback?: React.ReactNode;
}

export const RoleGate: React.FC<RoleGateProps> = ({
  children,
  requiredRole,
  fallback
}) => {
  const { user } = useAuth();
  
  // Mock role check - replace with actual role checking logic
  const userRole = 'manager'; // Would come from user context/database
  
  const roleHierarchy = {
    'trial': 0,
    'member': 1,
    'manager': 2,
    'admin': 3,
    'super_admin': 4
  };
  
  const hasAccess = roleHierarchy[userRole] >= roleHierarchy[requiredRole];
  
  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <Alert className="m-6">
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Access denied. This section requires {requiredRole} role or higher.
        </AlertDescription>
      </Alert>
    );
  }
  
  return <>{children}</>;
};