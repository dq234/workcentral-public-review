import React from 'react';
import { ClientMaintenanceList } from '@/components/maintenance';

const MaintenancePage: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Maintenance Requests</h1>
        <p className="text-muted-foreground">Report and track facility issues</p>
      </div>
      <ClientMaintenanceList />
    </div>
  );
};

export default MaintenancePage;
