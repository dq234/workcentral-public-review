
import React from 'react';
import { Card } from "@/components/ui/card";
import { Check, X } from 'lucide-react';

interface NameAvailabilityCardProps {
  isAvailable: boolean;
  businessName: string;
}

const NameAvailabilityCard: React.FC<NameAvailabilityCardProps> = ({ 
  isAvailable, 
  businessName 
}) => {
  return (
    <Card className={`p-4 ${isAvailable ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
      <div className="flex items-center gap-3">
        {isAvailable ? (
          <Check className="h-6 w-6 text-green-600" />
        ) : (
          <X className="h-6 w-6 text-red-600" />
        )}
        <div>
          <h3 className="font-medium">
            {isAvailable 
              ? `"${businessName}" appears to be available!` 
              : `"${businessName}" may already be registered.`}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {isAvailable 
              ? "You can proceed with this name for your business registration." 
              : "Consider using a different name or a variation."}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default NameAvailabilityCard;
