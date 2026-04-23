
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { VirtualOfficeAddress, formatAddress } from '../data/addressOptions';

interface CurrentAddressCardProps {
  currentAddressOption: VirtualOfficeAddress | undefined;
  handleCopyAddress: (address: VirtualOfficeAddress) => void;
}

const CurrentAddressCard: React.FC<CurrentAddressCardProps> = ({ 
  currentAddressOption,
  handleCopyAddress
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Current Address</CardTitle>
        <CardDescription>This is your current virtual office address</CardDescription>
      </CardHeader>
      <CardContent>
        {currentAddressOption ? (
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <h3 className="font-semibold text-lg">
                {currentAddressOption.city}, {currentAddressOption.state || currentAddressOption.country}
              </h3>
              {formatAddress(currentAddressOption)}
            </div>
            <Button variant="outline" size="sm" onClick={() => handleCopyAddress(currentAddressOption)}>
              <Copy className="h-4 w-4 mr-2" />
              Copy Address
            </Button>
          </div>
        ) : (
          <p className="text-muted-foreground">No address currently assigned.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default CurrentAddressCard;
