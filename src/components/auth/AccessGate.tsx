
import React from 'react';

interface AccessGateProps {
  children: React.ReactNode;
  moduleId: string;
  requireAuth?: boolean;
  requiredRoles?: string[];
}

export const AccessGate: React.FC<AccessGateProps> = ({ 
  children, 
  moduleId, 
  requireAuth = false,
  requiredRoles = []
}) => {
  // For now, just render the children - we'll implement proper auth later
  return <>{children}</>;
};
