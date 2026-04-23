
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VirtualOfficeAddress } from '@/hooks/virtualOffice/types';
import { toast } from 'sonner';
import { addressOptions, formatAddress } from './data/addressOptions';
import CurrentAddressCard from './components/CurrentAddressCard';
import AddressOptionList from './components/AddressOptionList';

interface AddressSelectionProps {
  currentAddress: VirtualOfficeAddress;
  onUpdateAddress: (addressId: string) => Promise<boolean | null>;
}

const AddressSelection: React.FC<AddressSelectionProps> = ({ currentAddress, onUpdateAddress }) => {
  const [selectedAddress, setSelectedAddress] = useState<string>(currentAddress.id || '');

  const handleCopyAddress = (address: VirtualOfficeAddress) => {
    const fullAddress = formatAddress(address);
    navigator.clipboard.writeText(fullAddress);
    toast.success("Address copied to clipboard");
  };

  const handleUpdateAddress = async () => {
    const newAddress = addressOptions.find(a => a.id === selectedAddress);
    if (!newAddress) return;
    
    // In a real implementation, this would call the API
    const success = await onUpdateAddress(newAddress.id);
    
    if (success) {
      toast.success("Your virtual office address has been updated");
    }
  };

  const currentAddressOption = addressOptions.find(a => a.id === currentAddress.id);

  return (
    <div className="space-y-6">
      <CurrentAddressCard 
        currentAddressOption={currentAddressOption} 
        handleCopyAddress={handleCopyAddress} 
      />

      <Card>
        <CardHeader>
          <CardTitle>Available Addresses</CardTitle>
          <CardDescription>
            Choose from our premium business addresses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AddressOptionList 
            addressOptions={addressOptions}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
          />
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline">
            View on Map
          </Button>
          <Button 
            onClick={handleUpdateAddress}
            disabled={selectedAddress === currentAddress.id}
          >
            Update Address
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AddressSelection;
