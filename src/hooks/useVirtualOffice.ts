
import { useVirtualOfficeData } from './virtualOffice/useVirtualOfficeData';
import { useMailManagement } from './virtualOffice/useMailManagement';
import { useAddressManagement } from './virtualOffice/useAddressManagement';
import { VirtualOfficeHookResult } from './virtualOffice/types';

// Re-export the types for easy access
export * from './virtualOffice/types';

export const useVirtualOffice = (): VirtualOfficeHookResult => {
  const { 
    virtualOffice, 
    setVirtualOffice,
    loading, 
    error, 
    fetchVirtualOffice 
  } = useVirtualOfficeData();
  
  const { forwardMail, archiveMail } = useMailManagement(virtualOffice, setVirtualOffice);
  const { updateAddress } = useAddressManagement(virtualOffice, setVirtualOffice);

  return {
    virtualOffice,
    loading,
    error,
    fetchVirtualOffice,
    forwardMail,
    archiveMail,
    updateAddress
  };
};
