import React from 'react';

interface InternalAccessGateProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

export const InternalAccessGate: React.FC<InternalAccessGateProps> = ({ children }) => {
  // Minimal pass-through gate; role checks can be added later
  return <>{children}</>;
};

export default InternalAccessGate;
