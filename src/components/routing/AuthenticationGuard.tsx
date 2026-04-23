import React from 'react';

interface AuthenticationGuardProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

export const AuthenticationGuard: React.FC<AuthenticationGuardProps> = ({ children }) => {
  // Minimal pass-through guard; assumes authentication handled elsewhere
  return <>{children}</>;
};

export default AuthenticationGuard;
