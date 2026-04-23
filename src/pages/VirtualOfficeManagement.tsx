
import React from 'react';
import { useVirtualOffice } from '@/hooks/useVirtualOffice';
import VirtualOfficeManagementComponent from '@/components/services/virtual-office/VirtualOfficeManagement';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

const VirtualOfficeManagement: React.FC = () => {
  const { 
    virtualOffice, 
    loading, 
    error, 
    forwardMail, 
    archiveMail, 
    updateAddress 
  } = useVirtualOffice();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-6 text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Error</h1>
        <p className="mb-4">There was an error loading your virtual office data.</p>
        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  if (!virtualOffice) {
    return (
      <div className="container mx-auto px-4 py-6 text-center">
        <h1 className="text-2xl font-bold mb-4">No Virtual Office Found</h1>
        <p className="mb-4">You don't have a virtual office service set up yet.</p>
        <p className="text-sm text-muted-foreground">
          Please visit our Virtual Office page to select a plan and set up your service.
        </p>
      </div>
    );
  }

  return (
    <VirtualOfficeManagementComponent
      virtualOffice={virtualOffice}
      onForwardMail={forwardMail}
      onArchiveMail={archiveMail}
      onUpdateAddress={updateAddress}
    />
  );
};

export default VirtualOfficeManagement;
