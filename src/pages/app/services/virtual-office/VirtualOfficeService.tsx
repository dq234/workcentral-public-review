
import React from 'react';
import VirtualOfficeManagement from './VirtualOfficeManagement';
import { ServiceErrorBoundary } from '@/components/error/ServiceErrorBoundary';

const VirtualOfficeService: React.FC = () => {
  return (
    <ServiceErrorBoundary serviceName="Virtual Office">
      <VirtualOfficeManagement />
    </ServiceErrorBoundary>
  );
};

export default VirtualOfficeService;
