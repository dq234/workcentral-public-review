
import React from 'react';
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { VirtualOfficeAddress, formatAddress } from '../data/addressOptions';

interface AddressOptionListProps {
  addressOptions: VirtualOfficeAddress[];
  selectedAddress: string;
  setSelectedAddress: (value: string) => void;
}

const AddressOptionList: React.FC<AddressOptionListProps> = ({
  addressOptions,
  selectedAddress,
  setSelectedAddress
}) => {
  return (
    <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addressOptions.map((address) => (
          <div 
            key={address.id} 
            className={`border rounded-lg p-4 transition-all ${
              selectedAddress === address.id 
                ? 'border-primary bg-primary/5' 
                : 'hover:border-primary/30'
            }`}
          >
            <div className="flex items-start space-x-3">
              <RadioGroupItem 
                value={address.id} 
                id={address.id}
              />
              <div className="space-y-1.5 flex-1">
                <div className="flex justify-between">
                  <Label htmlFor={address.id} className="font-medium text-base">
                    {address.city}, {address.state || address.country}
                  </Label>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatAddress(address)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </RadioGroup>
  );
};

export default AddressOptionList;
