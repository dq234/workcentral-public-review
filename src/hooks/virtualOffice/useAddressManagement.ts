
import { useState } from 'react';
import { toast } from 'sonner';
import { VirtualOfficeData } from './types';
import { virtualOfficeLocations } from './virtualOfficeUtils';

export const useAddressManagement = (
  virtualOffice: VirtualOfficeData | null,
  setVirtualOffice: React.Dispatch<React.SetStateAction<VirtualOfficeData | null>>
) => {
  const [addressLoading, setAddressLoading] = useState<boolean>(false);
  
  // Update address
  const updateAddress = async (addressId: string) => {
    if (!virtualOffice) return null;
    setAddressLoading(true);

    try {
      // Find the address from our locations
      const newAddress = virtualOfficeLocations.find(a => a.id === addressId);
      if (!newAddress) {
        toast.error('Address not found');
        return false;
      }

      setVirtualOffice({
        ...virtualOffice,
        address: newAddress
      });

      toast.success('Address updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating address:', error);
      toast.error('Failed to update address. Please try again.');
      return false;
    } finally {
      setAddressLoading(false);
    }
  };
  
  return {
    updateAddress,
    addressLoading,
    availableLocations: virtualOfficeLocations
  };
};
