
import React from 'react';
import PhysicalOfficeManagement from './PhysicalOfficeManagement';
import { ServiceErrorBoundary } from '@/components/error/ServiceErrorBoundary';

const PhysicalOfficeService: React.FC = () => {
  return (
    <ServiceErrorBoundary serviceName="Physical Office">
      <PhysicalOfficeManagement />
    </ServiceErrorBoundary>
  );
};

export default PhysicalOfficeService;
