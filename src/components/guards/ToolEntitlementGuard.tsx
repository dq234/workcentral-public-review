/**
 * ToolEntitlementGuard — lightweight wrapper using ToolAccessControl.
 * Provided for consistency with guard naming convention.
 */
import React from 'react';
import ToolAccessControl from '@/pages/app/tools/components/ToolAccessControl';

interface ToolEntitlementGuardProps {
  toolId: string;
  children: React.ReactNode;
}

export const ToolEntitlementGuard: React.FC<ToolEntitlementGuardProps> = ({ toolId, children }) => {
  return (
    <ToolAccessControl toolId={toolId}>
      {children}
    </ToolAccessControl>
  );
};

export default ToolEntitlementGuard;
