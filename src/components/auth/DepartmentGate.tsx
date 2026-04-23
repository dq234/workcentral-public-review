import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building } from 'lucide-react';

interface DepartmentGateProps {
  children: React.ReactNode;
  department: 'sales' | 'finance' | 'hr' | 'legal' | 'projects' | 'marketing' | 'bi';
  fallback?: React.ReactNode;
}

export const DepartmentGate: React.FC<DepartmentGateProps> = ({
  children,
  department,
  fallback
}) => {
  const { user } = useAuth();
  
  // Mock department access check - replace with actual logic
  const userDepartments = ['sales', 'finance']; // Would come from user context/database
  const isAdmin = true; // Admins have access to all departments
  
  const hasAccess = isAdmin || userDepartments.includes(department);
  
  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <Alert className="m-6">
        <Building className="h-4 w-4" />
        <AlertDescription>
          Access denied. You don't have permission to access the {department} department.
        </AlertDescription>
      </Alert>
    );
  }
  
  return <>{children}</>;
};