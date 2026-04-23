import React from 'react';
import { useKioskWorkspaceId } from '@/hooks/useKioskWorkspace';
import EnhancedVisitorKiosk from './EnhancedVisitorKiosk';

const VisitorKiosk: React.FC = () => {
  // Use the default WorkCentral workspace for all public kiosk visitors
  const workspaceId = useKioskWorkspaceId();

  return (
    <EnhancedVisitorKiosk 
      workspaceId={workspaceId}
    />
  );
};

export default VisitorKiosk;
